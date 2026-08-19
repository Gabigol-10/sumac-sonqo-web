from sqlalchemy import Column, Integer, String, Boolean, DateTime, Date, Time
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database.database import Base

class Encounter(Base):
    __tablename__ = "encounters"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(100), nullable=False)
    theme = Column(String(150), nullable=True)
    description = Column(String, nullable=True)
    date = Column(Date, nullable=False)
    time = Column(Time, nullable=False)
    location = Column(String(150), nullable=False)
    is_published = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    activities = relationship("Activity", back_populates="encounter", cascade="all, delete-orphan")
    attendance_records = relationship("Attendance", back_populates="encounter", cascade="all, delete-orphan")
    reflections = relationship("Reflection", back_populates="encounter", cascade="all, delete-orphan")
