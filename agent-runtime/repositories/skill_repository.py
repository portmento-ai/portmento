from typing import List, Optional
from sqlalchemy.orm import Session

from models.models import Skill


class SkillRepository:
    def __init__(self, db: Session) -> None:
        self.db = db

    def get_active_skills(self, tenant_id: int) -> List[Skill]:
        return (
            self.db.query(Skill)
            .filter(Skill.tenant_id == tenant_id, Skill.is_active == True)
            .all()
        )

    def get_by_name(self, tenant_id: int, name: str) -> Optional[Skill]:
        return (
            self.db.query(Skill)
            .filter(Skill.tenant_id == tenant_id, Skill.name == name, Skill.is_active == True)
            .first()
        )
