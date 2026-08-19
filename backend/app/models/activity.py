from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Date
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.database import Base

class ActivityAssignment(Base):
    __tablename__ = "activity_assignments"

    activity_id = Column(Integer, ForeignKey("activities.id", ondelete="CASCADE"), primary_key=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), primary_key=True)
    assigned_at = Column(DateTime, default=datetime.utcnow, nullable=False)

class Activity(Base):
    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)
    encounter_id = Column(Integer, ForeignKey("encounters.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(100), nullable=False)
    description = Column(String, nullable=True)
    due_date = Column(Date, nullable=False)
    status = Column(String(20), default="PENDING", nullable=False) # "PENDING", "IN_PROGRESS", "COMPLETED"
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    encounter = relationship("Encounter", back_populates="activities")
    assignees = relationship("User", secondary="activity_assignments", back_populates="assigned_activities")
