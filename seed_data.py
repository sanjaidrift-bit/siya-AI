import os
os.environ["DISABLE_SQLALCHEMY_CEXT"] = "1"
os.environ["SQLALCHEMY_DISABLE_CEXT"] = "1"

from datetime import datetime, date, timedelta
from app import create_app
from models import (
    db, User, Role, VolunteerProfile, Activity, ActivityRegistration,
    WorkLog, StudentApplication, StageHistory, EventPost, Notification, AuditLog
)
from services.ranking_service import RankingService

def seed_database():
    app = create_app()
    with app.app_context():
        print("Creating all database tables...")
        db.create_all()

        # Check if already seeded
        if User.query.filter_by(email="admin@maatram.org").first():
            print("Database already contains seed data. Running ranking sync...")
            RankingService.recalculate_all_rankings()
            print("Done!")
            return

        print("Seeding MAATRAM platform with comprehensive production-grade data...")

        # 1. Create Owner / Admin account
        admin = User(
            email="admin@maatram.org",
            phone="9876543210",
            full_name="Sujeeth Kumar (Managing Trustee)",
            role=Role.ADMIN,
            district="Chennai",
            college="MAATRAM Foundation HQ",
            avatar="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150"
        )
        admin.set_password("admin123")
        db.session.add(admin)

        # 2. Create Staff / Coordinator account
        staff = User(
            email="staff@maatram.org",
            phone="9876543211",
            full_name="Priya Dharshini (Operations Lead)",
            role=Role.STAFF,
            district="Coimbatore",
            college="PSG College of Technology",
            avatar="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150"
        )
        staff.set_password("staff123")
        db.session.add(staff)

        # 3. Create Volunteers across Tamil Nadu districts
        volunteers_data = [
            {
                "name": "Kavitha Ramanathan",
                "email": "kavitha.r@maatram.org",
                "phone": "9840112233",
                "district": "Chennai",
                "area": "T. Nagar",
                "college": "Anna University, CEG Campus",
                "dept": "Computer Science",
                "skills": "Teaching, Youth Mentorship, Public Speaking",
                "avail": "Weekends",
                "avatar": "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
            },
            {
                "name": "Arun Prakash",
                "email": "arun.prakash@maatram.org",
                "phone": "9840223344",
                "district": "Coimbatore",
                "area": "Gandhipuram",
                "college": "Coimbatore Institute of Technology",
                "dept": "Mechanical Engineering",
                "skills": "Disaster Relief, Logistics, First Aid",
                "avail": "Full-time",
                "avatar": "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150"
            },
            {
                "name": "Meenakshi Sundaram",
                "email": "meenakshi.s@maatram.org",
                "phone": "9840334455",
                "district": "Madurai",
                "area": "KK Nagar",
                "college": "Thiagarajar College of Engineering",
                "dept": "Information Technology",
                "skills": "Coding Bootcamp Instructor, Event Host",
                "avail": "Weekends",
                "avatar": "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150"
            },
            {
                "name": "Vigneshwaran K",
                "email": "vignesh.k@maatram.org",
                "phone": "9840445566",
                "district": "Tiruchirappalli",
                "area": "Thillai Nagar",
                "college": "National Institute of Technology (NIT Trichy)",
                "dept": "Civil Engineering",
                "skills": "Tree Plantation, Lake Restoration, Coordination",
                "avail": "Evenings",
                "avatar": "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150"
            },
            {
                "name": "Deepa Narayanan",
                "email": "deepa.n@maatram.org",
                "phone": "9840556677",
                "district": "Salem",
                "area": "Fairlands",
                "college": "Government College of Engineering, Salem",
                "dept": "Electronics & Communication",
                "skills": "Career Guidance, Communication Skills",
                "avail": "Weekends",
                "avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150"
            },
            {
                "name": "Siddharth Rajan",
                "email": "siddharth.r@maatram.org",
                "phone": "9840667788",
                "district": "Tirunelveli",
                "area": "Palayamkottai",
                "college": "St. Xavier's College",
                "dept": "Commerce",
                "skills": "Blood Donation Drives, First Aid",
                "avail": "Weekends",
                "avatar": "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150"
            },
            {
                "name": "Ananya Venkatesh",
                "email": "ananya.v@maatram.org",
                "phone": "9840778899",
                "district": "Vellore",
                "area": "Katpadi",
                "college": "Vellore Institute of Technology (VIT)",
                "dept": "Biotechnology",
                "skills": "Health Awareness, Medical Camps Support",
                "avail": "On-demand",
                "avatar": "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150"
            },
            {
                "name": "Karthik Subburaj",
                "email": "karthik.s@maatram.org",
                "phone": "9840889900",
                "district": "Erode",
                "area": "Perundurai Road",
                "college": "Bannari Amman Institute of Technology",
                "dept": "Agriculture Engineering",
                "skills": "Organic Farming, Sustainable Living Workshops",
                "avail": "Weekends",
                "avatar": "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150"
            }
        ]

        vol_profiles = []
        for i, vd in enumerate(volunteers_data, start=1):
            user = User(
                email=vd["email"],
                phone=vd["phone"],
                full_name=vd["name"],
                role=Role.VOLUNTEER,
                district=vd["district"],
                college=vd["college"],
                avatar=vd["avatar"],
                auth_provider="local"
            )
            user.set_password("volunteer123")
            db.session.add(user)
            db.session.flush()

            profile = VolunteerProfile(
                user_id=user.id,
                volunteer_id=f"MAT-VOL-2026-{1000 + i}",
                skills=vd["skills"],
                availability=vd["avail"],
                department=vd["dept"],
                area=vd["area"],
                is_available=True
            )
            db.session.add(profile)
            vol_profiles.append(profile)

        # 4. Create Community Activities
        today = date.today()
        activities_data = [
            {
                "title": "Ignite Minds: Digital Literacy for Rural Students",
                "desc": "Hands-on computer training and basic digital skills for students in government high schools.",
                "cat": "Education",
                "date": today + timedelta(days=4),
                "district": "Chennai",
                "location": "Government Higher Secondary School, Saidapet",
                "req": 15,
                "hours": 6.0,
                "status": "Open"
            },
            {
                "title": "Cauvery Basin Afforestation & Seedball Drive",
                "desc": "Planting 1,500 native saplings along the river catchment belt to combat soil erosion.",
                "cat": "Environment",
                "date": today + timedelta(days=9),
                "district": "Tiruchirappalli",
                "location": "Srirangam Riverbanks, Trichy",
                "req": 30,
                "hours": 5.0,
                "status": "Open"
            },
            {
                "title": "Project Nalavazhvu: Free Preventive Health Camp",
                "desc": "Assisting doctors, organizing patient queues, and conducting basic vital checks for elderly citizens.",
                "cat": "Health",
                "date": today + timedelta(days=12),
                "district": "Madurai",
                "location": "Community Hall, Teppakulam",
                "req": 20,
                "hours": 7.0,
                "status": "Open"
            },
            {
                "title": "Youth Career Mentorship & Resume Clinic",
                "desc": "1-on-1 resume review and interview mock sessions for first-generation college graduates.",
                "cat": "Education",
                "date": today + timedelta(days=15),
                "district": "Coimbatore",
                "location": "PSG Sarvajana Higher Secondary School",
                "req": 25,
                "hours": 4.5,
                "status": "Open"
            },
            {
                "title": "Clean Kovai: Lake Restoration & Plastic Sweep",
                "desc": "Community clean-up drive removing non-biodegradable waste from Singanallur Lake shores.",
                "cat": "Environment",
                "date": today - timedelta(days=6),
                "district": "Coimbatore",
                "location": "Singanallur Lake Eco-Park",
                "req": 25,
                "hours": 5.0,
                "status": "Completed"
            },
            {
                "title": "Chennai Monsoon Readiness & Relief Kit Assembly",
                "desc": "Packing 2,000 emergency relief kits and sorting non-perishable goods for vulnerable zones.",
                "cat": "Disaster Relief",
                "date": today - timedelta(days=14),
                "district": "Chennai",
                "location": "MAATRAM Central Warehouse, Guindy",
                "req": 40,
                "hours": 8.0,
                "status": "Completed"
            }
        ]

        created_activities = []
        for ad in activities_data:
            act = Activity(
                title=ad["title"],
                description=ad["desc"],
                category=ad["cat"],
                event_date=ad["date"],
                district=ad["district"],
                location=ad["location"],
                required_volunteers=ad["req"],
                est_hours=ad["hours"],
                points_multiplier=10,
                status=ad["status"],
                created_by_id=admin.id
            )
            db.session.add(act)
            created_activities.append(act)

        db.session.flush()

        # 5. Add Registrations and Verified Work Logs to generate real leaderboards
        completed_act_1 = created_activities[4] # Lake restoration (5 hrs)
        completed_act_2 = created_activities[5] # Relief kit (8 hrs)

        # Kavitha (Rank 1 candidate)
        for act, hrs in [(completed_act_2, 8.0), (completed_act_1, 5.0)]:
            reg = ActivityRegistration(activity_id=act.id, volunteer_id=vol_profiles[0].id, status="Completed")
            db.session.add(reg)
            log = WorkLog(
                activity_id=act.id,
                volunteer_id=vol_profiles[0].id,
                actual_hours=hrs,
                points_awarded=int(hrs * 10) + 20, # bonus
                work_date=act.event_date,
                verification_status="Verified",
                verified_by_id=admin.id,
                verified_at=datetime.utcnow() - timedelta(days=2),
                remarks="Outstanding commitment and leadership."
            )
            db.session.add(log)

        # Arun (Rank 2 candidate)
        reg = ActivityRegistration(activity_id=completed_act_1.id, volunteer_id=vol_profiles[1].id, status="Completed")
        db.session.add(reg)
        log = WorkLog(
            activity_id=completed_act_1.id,
            volunteer_id=vol_profiles[1].id,
            actual_hours=5.0,
            points_awarded=50,
            work_date=completed_act_1.event_date,
            verification_status="Verified",
            verified_by_id=admin.id,
            verified_at=datetime.utcnow() - timedelta(days=3),
            remarks="Excellent teamwork in waste management."
        )
        db.session.add(log)

        # Meenakshi (Rank 3 candidate)
        reg = ActivityRegistration(activity_id=completed_act_2.id, volunteer_id=vol_profiles[2].id, status="Completed")
        db.session.add(reg)
        log = WorkLog(
            activity_id=completed_act_2.id,
            volunteer_id=vol_profiles[2].id,
            actual_hours=8.0,
            points_awarded=80,
            work_date=completed_act_2.event_date,
            verification_status="Verified",
            verified_by_id=staff.id,
            verified_at=datetime.utcnow() - timedelta(days=5),
            remarks="Great logistical coordination."
        )
        db.session.add(log)

        # 6. Create Student Applications across the 7 stages
        student_user = User(
            email="student.anand@maatram.org",
            phone="9876500001",
            full_name="Anandhan Murugan",
            role=Role.STUDENT,
            district="Madurai",
            college="Madurai Kamaraj University College",
            avatar="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150"
        )
        student_user.set_password("student123")
        db.session.add(student_user)
        db.session.flush()

        students_sample = [
            {
                "user_id": student_user.id,
                "app_id": "MAT-STU-2026-1001",
                "name": "Anandhan Murugan",
                "sid": "MKU-2024-ENG-042",
                "college": "Madurai Kamaraj University College",
                "dept": "Mechanical Engineering",
                "year": "2nd Year",
                "district": "Madurai",
                "area": "Alagarkoil Road",
                "email": "student.anand@maatram.org",
                "phone": "9876500001",
                "stage": 7,
                "status": "Selected by MAATRAM",
                "decision": "Selected",
                "sop": "First generation graduate seeking scholarship assistance and engineering project mentorship."
            },
            {
                "user_id": None,
                "app_id": "MAT-STU-2026-1002",
                "name": "Pavithra Selvakumar",
                "sid": "GCT-2025-CSE-118",
                "college": "Government College of Technology, Coimbatore",
                "dept": "Computer Science & Engineering",
                "year": "1st Year",
                "district": "Coimbatore",
                "area": "Thudiyalur",
                "email": "pavithra.s@gmail.com",
                "phone": "9841234567",
                "stage": 6,
                "status": "Under Final Review",
                "decision": "Pending",
                "sop": "Passionate about AI and community upliftment. Family annual income below ₹80,000."
            },
            {
                "user_id": None,
                "app_id": "MAT-STU-2026-1003",
                "name": "Dinesh Chandran",
                "sid": "ACCET-2024-EEE-077",
                "college": "Alagappa Chettiar College of Engineering, Karaikudi",
                "dept": "Electrical & Electronics",
                "year": "3rd Year",
                "district": "Salem",
                "area": "Hasthampatti",
                "email": "dinesh.c@gmail.com",
                "phone": "9842345678",
                "stage": 5,
                "status": "Verification Completed",
                "decision": "Pending",
                "sop": "Need financial support for final year fee and renewable energy project model."
            },
            {
                "user_id": None,
                "app_id": "MAT-STU-2026-1004",
                "name": "Revathi Ganesan",
                "sid": "AU-2025-CIV-033",
                "college": "Anna University Regional Campus, Tirunelveli",
                "dept": "Civil Engineering",
                "year": "1st Year",
                "district": "Tirunelveli",
                "area": "Vannarpettai",
                "email": "revathi.g@gmail.com",
                "phone": "9843456789",
                "stage": 4,
                "status": "Meeting Completed",
                "decision": "Pending",
                "sop": "Aspiring structural engineer dedicated to helping rural infrastructure."
            },
            {
                "user_id": None,
                "app_id": "MAT-STU-2026-1005",
                "name": "Manojkumar B",
                "sid": "CEG-2025-ECE-209",
                "college": "College of Engineering Guindy (Anna University)",
                "dept": "ECE",
                "year": "2nd Year",
                "district": "Chennai",
                "area": "Tambaram",
                "email": "manoj.b@gmail.com",
                "phone": "9844567890",
                "stage": 3,
                "status": "Panel Meeting Completed",
                "decision": "Pending",
                "sop": "Excelling in academics with 8.9 CGPA, seeking MAATRAM mentorship."
            },
            {
                "user_id": None,
                "app_id": "MAT-STU-2026-1006",
                "name": "Keerthana M",
                "sid": "TCE-2026-IT-055",
                "college": "Thiagarajar College of Engineering",
                "dept": "Information Technology",
                "year": "1st Year",
                "district": "Madurai",
                "area": "Tirupparankunram",
                "email": "keerthana.m@gmail.com",
                "phone": "9845678901",
                "stage": 2,
                "status": "Orientation Completed",
                "decision": "Pending",
                "sop": "Wants to empower girls in coding through community workshops."
            },
            {
                "user_id": None,
                "app_id": "MAT-STU-2026-1007",
                "name": "Subash Chandra Bose",
                "sid": "NITT-2026-ME-142",
                "college": "NIT Tiruchirappalli",
                "dept": "Mechanical Engineering",
                "year": "1st Year",
                "district": "Tiruchirappalli",
                "area": "BHEL Township",
                "email": "subash.cb@gmail.com",
                "phone": "9846789012",
                "stage": 1,
                "status": "Application Received",
                "decision": "Pending",
                "sop": "Newly submitted scholarship application awaiting verification."
            }
        ]

        stage_titles = {
            1: "Application Received",
            2: "Orientation Meeting",
            3: "Panel Meeting",
            4: "Face-to-Face Meeting",
            5: "Background Verification",
            6: "Final Review",
            7: "Final Selection"
        }

        for s in students_sample:
            app_rec = StudentApplication(
                user_id=s["user_id"],
                application_id=s["app_id"],
                full_name=s["name"],
                student_id=s["sid"],
                college_name=s["college"],
                department=s["dept"],
                year_of_study=s["year"],
                district=s["district"],
                area=s["area"],
                email=s["email"],
                mobile_number=s["phone"],
                statement_of_purpose=s["sop"],
                current_stage=s["stage"],
                status=s["status"],
                final_decision=s["decision"]
            )
            db.session.add(app_rec)
            db.session.flush()

            # Add historical timeline entries for every stage completed
            for stage_num in range(1, s["stage"] + 1):
                sh = StageHistory(
                    application_id=app_rec.id,
                    stage_number=stage_num,
                    stage_name=stage_titles[stage_num],
                    status_label=stage_titles[stage_num] if stage_num < 7 else ("Selected by MAATRAM" if s["decision"] == "Selected" else "Application Processed"),
                    remarks=f"Completed {stage_titles[stage_num]} stage successfully with positive reviewer notes.",
                    updated_by_id=admin.id,
                    updated_at=datetime.utcnow() - timedelta(days=20 - stage_num * 2)
                )
                db.session.add(sh)

        # 7. Create Events and LinkedIn Posts
        events_sample = [
            {
                "title": "MAATRAM Annual Education Conclave 2026",
                "desc": "Celebrating 500+ successful scholarship recipients and honoring top district volunteer leaders across Tamil Nadu.",
                "date": today - timedelta(days=10),
                "district": "Chennai",
                "image": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
                "linkedin": "https://www.linkedin.com/feed/update/urn:li:activity:7123456789012345678/"
            },
            {
                "title": "Clean Rivers Drive: Cauvery Revitalization Project",
                "desc": "Over 80 volunteers joined forces to collect 2.4 tons of riverbed waste and sow 5,000 seedballs.",
                "date": today - timedelta(days=18),
                "district": "Tiruchirappalli",
                "image": "https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?w=800",
                "linkedin": "https://www.linkedin.com/feed/update/urn:li:activity:7123456789012345679/"
            },
            {
                "title": "Mega Health & Eye Screening Camp",
                "desc": "Partnered with leading ophthalmologists to provide free spectacles and diagnostics for 650 rural elders.",
                "date": today - timedelta(days=25),
                "district": "Madurai",
                "image": "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800",
                "linkedin": "https://www.linkedin.com/feed/update/urn:li:activity:7123456789012345680/"
            },
            {
                "title": "Digital Saksharta Camp in Coimbatore Government Schools",
                "desc": "Interactive coding games, logic puzzles, and science demonstrations delivered by volunteer tech leads.",
                "date": today - timedelta(days=32),
                "district": "Coimbatore",
                "image": "https://images.unsplash.com/photo-1577896851231-70ef18881754?w=800",
                "linkedin": "https://www.linkedin.com/feed/update/urn:li:activity:7123456789012345681/"
            }
        ]

        for ev in events_sample:
            event_post = EventPost(
                title=ev["title"],
                description=ev["desc"],
                event_date=ev["date"],
                district=ev["district"],
                image_url=ev["image"],
                linkedin_url=ev["linkedin"],
                show_on_dashboard=True,
                author_id=admin.id
            )
            db.session.add(event_post)

        # 8. Notifications for Admin
        admin_notif = Notification(
            user_id=admin.id,
            title="System Ready",
            message="MAATRAM platform initialized with verified database records and analytics models.",
            category="info"
        )
        db.session.add(admin_notif)

        # 9. Audit Log
        init_audit = AuditLog(
            user_id=admin.id,
            action="SYSTEM_INIT",
            target_type="System",
            details="Initial production database schema and records created."
        )
        db.session.add(init_audit)

        db.session.commit()

        # Recalculate volunteer points and rankings across all records
        print("Recalculating volunteer points and rankings...")
        for vp in vol_profiles:
            RankingService.recalculate_volunteer_stats(vp.id)
        RankingService.recalculate_all_rankings()

        print("Database successfully seeded with realistic MAATRAM foundation records!")

if __name__ == "__main__":
    seed_database()
