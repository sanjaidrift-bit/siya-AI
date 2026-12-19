from datetime import datetime
from flask_sqlalchemy import SQLAlchemy  # type: ignore[reportMissingImports]
from flask_login import UserMixin  # type: ignore[reportMissingImports]
from werkzeug.security import generate_password_hash, check_password_hash  # type: ignore[reportMissingImports]

db = SQLAlchemy()

class Role:
    ADMIN = "admin"
    STAFF = "staff"
    VOLUNTEER = "volunteer"
    COLLEGE_STUDENT = "college_student"
    SCHOOL_STUDENT = "school_student"
    STUDENT = "college_student"  # backwards compatibility alias

class User(UserMixin, db.Model):
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=True, index=True)
    phone = db.Column(db.String(20), unique=True, nullable=True, index=True)
    full_name = db.Column(db.String(100), nullable=False)
    password_hash = db.Column(db.String(256), nullable=True)
    role = db.Column(db.String(20), default=Role.VOLUNTEER, nullable=False, index=True)
    district = db.Column(db.String(100), default="Chennai", nullable=False, index=True)
    college = db.Column(db.String(150), nullable=True)
    avatar = db.Column(db.String(255), default="/static/images/default-avatar.png")
    is_active_account = db.Column(db.Boolean, default=True)
    auth_provider = db.Column(db.String(50), default="local")  # local, google, phone_otp, email_otp
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    volunteer_profile = db.relationship("VolunteerProfile", backref="user", uselist=False, cascade="all, delete-orphan")
    student_application = db.relationship("StudentApplication", backref="user", uselist=False, cascade="all, delete-orphan")
    notifications = db.relationship("Notification", backref="user", lazy="dynamic", cascade="all, delete-orphan")
    audit_logs = db.relationship("AuditLog", backref="user", lazy="dynamic")

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        if not self.password_hash:
            return False
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "full_name": self.full_name,
            "email": self.email,
            "phone": self.phone,
            "role": self.role,
            "district": self.district,
            "college": self.college,
            "avatar": self.avatar,
            "auth_provider": self.auth_provider,
            "volunteer_id": self.volunteer_profile.volunteer_id if self.volunteer_profile else None
        }

class OTPRecord(db.Model):
    __tablename__ = "otp_records"

    id = db.Column(db.Integer, primary_key=True)
    identifier = db.Column(db.String(120), nullable=False, index=True)  # email or phone
    otp_code = db.Column(db.String(10), nullable=False)
    purpose = db.Column(db.String(50), default="login")  # login, reset_password
    expires_at = db.Column(db.DateTime, nullable=False)
    is_used = db.Column(db.Boolean, default=False)
    attempts = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class VolunteerProfile(db.Model):
    __tablename__ = "volunteer_profiles"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), unique=True, nullable=False)
    volunteer_id = db.Column(db.String(30), unique=True, nullable=False, index=True) # e.g. MAT-VOL-2026-001
    skills = db.Column(db.String(255), default="Teaching, Event Coordination")
    availability = db.Column(db.String(50), default="Weekends") # Weekends, Full-time, Evenings, On-demand
    department = db.Column(db.String(100), default="Computer Science")
    area = db.Column(db.String(100), default="Central")
    total_verified_hours = db.Column(db.Float, default=0.0)
    total_points = db.Column(db.Integer, default=0)
    current_rank = db.Column(db.Integer, default=0)
    previous_rank = db.Column(db.Integer, default=0)
    is_available = db.Column(db.Boolean, default=True)

    # Relationships
    registrations = db.relationship("ActivityRegistration", backref="volunteer", lazy="dynamic", cascade="all, delete-orphan")
    work_logs = db.relationship("WorkLog", backref="volunteer", lazy="dynamic", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "volunteer_id": self.volunteer_id,
            "full_name": self.user.full_name if self.user else "Unknown",
            "email": self.user.email if self.user else None,
            "phone": self.user.phone if self.user else None,
            "district": self.user.district if self.user else "Chennai",
            "area": self.area,
            "college": self.user.college if self.user else None,
            "department": self.department,
            "skills": self.skills,
            "availability": self.availability,
            "total_verified_hours": self.total_verified_hours,
            "total_points": self.total_points,
            "current_rank": self.current_rank,
            "previous_rank": self.previous_rank,
            "avatar": self.user.avatar if self.user else "/static/images/default-avatar.png"
        }

class Activity(db.Model):
    __tablename__ = "activities"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(100), default="Education")  # Education, Environment, Health, Disaster Relief
    event_date = db.Column(db.Date, nullable=False)
    district = db.Column(db.String(100), nullable=False, index=True)
    location = db.Column(db.String(200), nullable=False)
    required_volunteers = db.Column(db.Integer, default=10)
    est_hours = db.Column(db.Float, default=4.0)
    points_multiplier = db.Column(db.Integer, default=10) # 10 pts per hour
    status = db.Column(db.String(30), default="Open")  # Open, Ongoing, Completed, Cancelled
    created_by_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships
    registrations = db.relationship("ActivityRegistration", backref="activity", lazy="dynamic", cascade="all, delete-orphan")
    work_logs = db.relationship("WorkLog", backref="activity", lazy="dynamic", cascade="all, delete-orphan")

    def registered_count(self):
        return self.registrations.count()

    def to_dict(self, current_user_id=None):
        is_user_registered = False
        if current_user_id:
            user = User.query.get(current_user_id)
            if user and user.volunteer_profile:
                is_user_registered = ActivityRegistration.query.filter_by(
                    activity_id=self.id, volunteer_id=user.volunteer_profile.id
                ).first() is not None

        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "category": self.category,
            "event_date": self.event_date.strftime("%Y-%m-%d") if self.event_date else None,
            "district": self.district,
            "location": self.location,
            "required_volunteers": self.required_volunteers,
            "registered_count": self.registered_count(),
            "est_hours": self.est_hours,
            "points_multiplier": self.points_multiplier,
            "status": self.status,
            "is_user_registered": is_user_registered
        }

class ActivityRegistration(db.Model):
    __tablename__ = "activity_registrations"
    __table_args__ = (db.UniqueConstraint("activity_id", "volunteer_id", name="_activity_volunteer_uc"),)

    id = db.Column(db.Integer, primary_key=True)
    activity_id = db.Column(db.Integer, db.ForeignKey("activities.id"), nullable=False)
    volunteer_id = db.Column(db.Integer, db.ForeignKey("volunteer_profiles.id"), nullable=False)
    status = db.Column(db.String(30), default="Registered") # Registered, Attended, Completed, Absent
    registered_at = db.Column(db.DateTime, default=datetime.utcnow)

class WorkLog(db.Model):
    __tablename__ = "work_logs"

    id = db.Column(db.Integer, primary_key=True)
    activity_id = db.Column(db.Integer, db.ForeignKey("activities.id"), nullable=False)
    volunteer_id = db.Column(db.Integer, db.ForeignKey("volunteer_profiles.id"), nullable=False)
    actual_hours = db.Column(db.Float, nullable=False, default=0.0)
    points_awarded = db.Column(db.Integer, nullable=False, default=0)
    work_date = db.Column(db.Date, nullable=False)
    verification_status = db.Column(db.String(30), default="Pending", index=True) # Pending, Verified, Rejected
    verified_by_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    verified_at = db.Column(db.DateTime, nullable=True)
    remarks = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationship
    verified_by_user = db.relationship("User", foreign_keys=[verified_by_id])

    def to_dict(self):
        return {
            "id": self.id,
            "activity_id": self.activity_id,
            "activity_title": self.activity.title if self.activity else "General Work",
            "volunteer_id": self.volunteer_id,
            "volunteer_name": self.volunteer.user.full_name if self.volunteer and self.volunteer.user else "Unknown",
            "volunteer_code": self.volunteer.volunteer_id if self.volunteer else "N/A",
            "actual_hours": self.actual_hours,
            "points_awarded": self.points_awarded,
            "work_date": self.work_date.strftime("%Y-%m-%d") if self.work_date else None,
            "verification_status": self.verification_status,
            "verified_by": self.verified_by_user.full_name if self.verified_by_user else None,
            "verified_at": self.verified_at.strftime("%Y-%m-%d %H:%M") if self.verified_at else None,
            "remarks": self.remarks
        }

class StudentApplication(db.Model):
    __tablename__ = "student_applications"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    application_id = db.Column(db.String(30), unique=True, nullable=False, index=True) # e.g. MAT-STU-2026-101
    full_name = db.Column(db.String(100), nullable=False)
    student_id = db.Column(db.String(50), nullable=False)
    college_name = db.Column(db.String(150), nullable=False)
    department = db.Column(db.String(100), nullable=False)
    year_of_study = db.Column(db.String(20), nullable=False) # 1st Year, 2nd Year, etc.
    district = db.Column(db.String(100), nullable=False, index=True)
    area = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), nullable=False)
    mobile_number = db.Column(db.String(20), nullable=False)
    statement_of_purpose = db.Column(db.Text, nullable=True)
    
    # 7-stage verification
    current_stage = db.Column(db.Integer, default=1)  # 1 to 7
    status = db.Column(db.String(30), default="Application Received") 
    final_decision = db.Column(db.String(30), default="Pending") # Selected, Not Selected, Pending
    applied_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    stage_histories = db.relationship("StageHistory", backref="application", order_by="StageHistory.stage_number", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "application_id": self.application_id,
            "full_name": self.full_name,
            "student_id": self.student_id,
            "college_name": self.college_name,
            "department": self.department,
            "year_of_study": self.year_of_study,
            "district": self.district,
            "area": self.area,
            "email": self.email,
            "mobile_number": self.mobile_number,
            "statement_of_purpose": self.statement_of_purpose,
            "current_stage": self.current_stage,
            "status": self.status,
            "final_decision": self.final_decision,
            "applied_at": self.applied_at.strftime("%Y-%m-%d %H:%M"),
            "updated_at": self.updated_at.strftime("%Y-%m-%d %H:%M") if self.updated_at else None,
            "history": [sh.to_dict() for sh in self.stage_histories]
        }

class StageHistory(db.Model):
    __tablename__ = "stage_histories"

    id = db.Column(db.Integer, primary_key=True)
    application_id = db.Column(db.Integer, db.ForeignKey("student_applications.id"), nullable=False)
    stage_number = db.Column(db.Integer, nullable=False)
    stage_name = db.Column(db.String(100), nullable=False)
    status_label = db.Column(db.String(100), nullable=False)
    remarks = db.Column(db.Text, nullable=True)
    updated_by_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow)

    updated_by_user = db.relationship("User", foreign_keys=[updated_by_id])

    def to_dict(self):
        return {
            "id": self.id,
            "stage_number": self.stage_number,
            "stage_name": self.stage_name,
            "status_label": self.status_label,
            "remarks": self.remarks,
            "updated_by": self.updated_by_user.full_name if self.updated_by_user else "System",
            "updated_at": self.updated_at.strftime("%Y-%m-%d %H:%M") if self.updated_at else None
        }

class EventPost(db.Model):
    __tablename__ = "event_posts"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    event_date = db.Column(db.Date, nullable=False)
    district = db.Column(db.String(100), nullable=False)
    image_url = db.Column(db.String(500), nullable=False)
    linkedin_url = db.Column(db.String(500), nullable=True)
    show_on_dashboard = db.Column(db.Boolean, default=True)
    author_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "event_date": self.event_date.strftime("%Y-%m-%d") if self.event_date else None,
            "district": self.district,
            "image_url": self.image_url,
            "linkedin_url": self.linkedin_url,
            "show_on_dashboard": self.show_on_dashboard,
            "created_at": self.created_at.strftime("%Y-%m-%d")
        }

class Notification(db.Model):
    __tablename__ = "notifications"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    title = db.Column(db.String(150), nullable=False)
    message = db.Column(db.Text, nullable=False)
    category = db.Column(db.String(50), default="info")  # success, warning, info, ranking
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "message": self.message,
            "category": self.category,
            "is_read": self.is_read,
            "created_at": self.created_at.strftime("%b %d, %H:%M")
        }

class AuditLog(db.Model):
    __tablename__ = "audit_logs"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=True)
    action = db.Column(db.String(100), nullable=False)
    target_type = db.Column(db.String(50), nullable=False)
    target_id = db.Column(db.String(50), nullable=True)
    details = db.Column(db.Text, nullable=True)
    ip_address = db.Column(db.String(50), nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "user_name": self.user.full_name if self.user else "System",
            "action": self.action,
            "target_type": self.target_type,
            "target_id": self.target_id,
            "details": self.details,
            "created_at": self.created_at.strftime("%Y-%m-%d %H:%M:%S")
        }

class SystemSetting(db.Model):
    __tablename__ = "system_settings"

    key = db.Column(db.String(50), primary_key=True)
    value = db.Column(db.String(255), nullable=False)
    description = db.Column(db.String(255), nullable=True)
