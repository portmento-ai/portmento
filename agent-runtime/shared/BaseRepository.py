from sqlalchemy.orm import Session
from sqlalchemy import text, inspect
from typing import Type, TypeVar, Generic, Optional, List, Dict, Any

from exceptions.BadRequestException import BadRequestException

# Define a generic type for ORM models
T = TypeVar("T")


class BaseRepository(Generic[T]):
    def __init__(self, model: Type[T], tenant_id: Optional[str] = None):
        """
        Initialize the BaseRepository.

        :param model: The SQLAlchemy model class to operate on.
        :param tenant_id: Tenant ID for multi-tenancy filtering (optional).
        """
        self.model = model
        self.tenant_id = tenant_id

    def _query(self, db: Session):
        """
        ModelBase query method that includes tenant filtering if tenant_id is set.

        :param db: The database session.
        :return: A query object scoped to the tenant.
        """
        query = db.query(self.model)
        if self.tenant_id:
            query = query.filter(self.model.tenant_id == self.tenant_id)
        return query

    def get_by_id(self, db: Session, obj_id: int) -> Optional[T]:
        """
        Retrieve an object by its integer ID, scoped by tenant if applicable.

        :param db: The database session.
        :param obj_id: The ID of the object to retrieve.
        :return: The retrieved object or None if not found.
        """
        return self._query(db).filter(self.model.id == obj_id).first()

    def _get_by_nanoid(self, db: Session, obj_nanoid: str) -> Optional[T]:
        """
        Retrieve an object by its NanoID, scoped by tenant if applicable.

        :param db: The database session.
        :param obj_nanoid: The NanoID of the object to retrieve.
        :return: The retrieved object or None if not found.
        """
        return self._query(db).filter(self.model.nanoid == obj_nanoid).first()

    def safe_get_by_nanoid(self, db: Session, obj_nanoid: str) -> T:
        """
        Retrieve an object by its NanoID, raising an error if not found.

        :param db: The database session.
        :param obj_nanoid: The NanoID of the object to retrieve.
        :return: The retrieved object.
        :raises ValueError: If the object is not found.
        """
        obj = self._get_by_nanoid(db, obj_nanoid)
        if not obj:
            raise BadRequestException(f"{self.model.__name__} with NanoID {obj_nanoid} not found.")
        return obj

    def delete_by_id(self, db: Session, obj_id: int) -> bool:
        """
        Delete an object by its integer ID.

        :param db: The database session.
        :param obj_id: The ID of the object to delete.
        :return: True if the object was deleted, False otherwise.
        """
        obj = self.get_by_id(db, obj_id)
        if obj:
            db.delete(obj)
            db.flush()
            return True
        return False

    def safe_delete_by_nanoid(self, db: Session, obj_nanoid: str) -> None:
        """
        Delete an object by its NanoID.

        :param db: The database session.
        :param obj_nanoid: The NanoID of the object to delete.
        :return: True if the object was deleted, False otherwise.
        """
        obj = self.safe_get_by_nanoid(db, obj_nanoid)
        db.delete(obj)
        db.flush()

    def add(self, db: Session, obj: T) -> T:
        """
        Create and persist a new object in the database, including child objects.

        :param db: The database session.
        :param obj: The ORM model instance to add.
        :return: The created object.
        """
        print("Adding object")

        # Set tenant_id on the object and its child objects
        self.set_tenant_id_recursively(obj)

        # Add the object to the session
        db.add(obj)
        db.flush()  # Persist the object without committing
        return obj

    @staticmethod
    def execute_sql(db: Session, sql: str, params: Dict[str, Any] = None) -> List[Dict[str, Any]]:
        """
        Execute a raw SQL query and return the results as a list of dictionaries.

        :param db: The database session.
        :param sql: The raw SQL query to execute.
        :param params: Parameters to bind to the SQL query.
        :return: A list of rows represented as dictionaries.
        """
        result = db.execute(text(sql), params or {})
        return [dict(row) for row in result.fetchall()]

    def get_all(self, db: Session) -> List[T]:
        """
        Retrieve all objects of this type.

        :param db: The database session.
        :return: A list of all objects of this type.
        """
        return self._query(db).all()

    def update_by_nanoid(self, db: Session, obj_nanoid: str, updated_fields: Dict[str, Any]) -> Optional[T]:
        """
        Update fields of an existing object by its NanoID.

        :param db: The database session.
        :param obj_nanoid: The NanoID of the object to update.
        :param updated_fields: A dictionary containing the fields to update and their new values.
        :return: The updated object or None if not found.
        :raises ValueError: If the object is not found or the update fails.
        """
        obj = self._get_by_nanoid(db, obj_nanoid)
        if not obj:
            raise ValueError(f"{self.model.__name__} with NanoID {obj_nanoid} not found.")

        for key, value in updated_fields.items():
            if hasattr(obj, key):
                setattr(obj, key, value)
            else:
                raise ValueError(f"Field {key} does not exist on {self.model.__name__}.")

        db.flush()  # Persist changes to the database
        return obj

    def set_tenant_id_recursively(self, obj, visited=None):
        """Recursively sets tenant_id on an object and its related objects, avoiding infinite loops."""

        if visited is None:
            visited = set()  # Initialize a set to track visited objects

        obj_id = id(obj)  # Unique identifier for the object
        if obj_id in visited:
            return  # Prevent infinite loop

        visited.add(obj_id)  # Mark this object as visited

        # Set tenant_id on the object
        if hasattr(obj, "tenant_id") and self.tenant_id:
            obj.tenant_id = self.tenant_id

        # Iterate over attributes and relationships
        for attr in dir(obj):
            try:
                # Check if the attribute is a relationship
                relationship_property = inspect(type(obj)).relationships.get(attr)
                if relationship_property:
                    related_value = getattr(obj, attr)

                    # Handle one-to-many and many-to-many relationships
                    if isinstance(related_value, list):
                        for related_obj in related_value:
                            self.set_tenant_id_recursively(self, related_obj, visited)  # Pass visited set

                    # Handle one-to-one or many-to-one relationships
                    elif related_value is not None:
                        self.set_tenant_id_recursively(self, related_value, visited)  # Pass visited set

            except Exception:
                continue  # Ignore unexpected exceptions
