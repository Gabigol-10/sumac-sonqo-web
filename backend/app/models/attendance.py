from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.database import Base

class Attendance(Base):
    __tablename__ = "attendance"

    id = Column(Integer, primary_key=True, index=True)
    encounter_id = Column(Integer, ForeignKey("encounters.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    status = Column(String(20), default="PENDING", nullable=False) # "PENDING", "CONFIRMED", "ATTENDED", "ABSENT"
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    encounter = relationship("Encounter", back_populates="attendance_records")
    user = relationship("User", back_populates="attendance_records")

    __table_args__ = (
        UniqueConstraint("encounter_id", "user_id", name="uq_encounter_user_attendance"),
    )
