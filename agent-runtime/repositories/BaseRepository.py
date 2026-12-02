
from models.Models import Base
from shared.BaseRepository import BaseRepository


class BaseRepository(BaseRepository[Base]):
    def __init__(self, tenant_id: str):
        super().__init__(Base, tenant_id)
