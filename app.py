import os
from importlib import import_module
os.environ["DISABLE_SQLALCHEMY_CEXT"] = "1"
os.environ["SQLALCHEMY_DISABLE_CEXT"] = "1"

# pyright: reportMissingImports=false
from flask import Flask, render_template, redirect, url_for, request, send_from_directory
from flask_login import LoginManager, current_user

try:
    from flask_cors import CORS  # pyright: ignore[reportMissingImports,reportMissingModuleSource]
except ModuleNotFoundError:
    class CORS:
        def __init__(self, *args, **kwargs):
            pass

from config import Config
from models import db, User, VolunteerProfile

try:
    from routes.auth_routes import auth_bp
except ModuleNotFoundError as exc:
    if exc.name != "routes.auth_routes":
        raise
    auth_bp = None

try:
    volunteer_bp = import_module("routes.volunteer_routes").volunteer_bp
except ModuleNotFoundError as exc:
    if exc.name != "routes.volunteer_routes":
        raise
    volunteer_bp = None

try:
    from routes.admin_routes import admin_bp
except ModuleNotFoundError as exc:
    if exc.name != "routes.admin_routes":
        raise
    admin_bp = None

try:
    from routes.ranking_routes import ranking_bp
except ModuleNotFoundError as exc:
    if exc.name != "routes.ranking_routes":
        raise
    ranking_bp = None

try:
    from routes.notification_routes import notification_bp
except ModuleNotFoundError as exc:
    if exc.name != "routes.notification_routes":
        raise
    notification_bp = None

def create_app():
    app = Flask(__name__, template_folder="templates", static_folder="static")
    app.config.from_object(Config)

    # Initialize extensions
    db.init_app(app)
    CORS(app)

    login_manager = LoginManager()
    login_manager.login_view = "login_page"
    login_manager.login_message_category = "warning"
    login_manager.init_app(app)

    @login_manager.user_loader
    def load_user(user_id):
        return User.query.get(int(user_id))

    # Register API blueprints
    from routes.auth_routes import auth_bp
    from routes.admin_routes import admin_bp
    try:
        from routes.student_routes import student_bp # pyright: ignore[reportMissingImports]
    except ModuleNotFoundError as exc:
        if exc.name != "routes.student_routes":
            raise
        student_bp = None
    try:
        from routes.map_routes import map_bp
    except ModuleNotFoundError as exc:
        if exc.name != "routes.map_routes":
            raise
        map_bp = None
    try:
        from routes.event_routes import event_bp
    except ModuleNotFoundError as exc:
        if exc.name != "routes.event_routes":
            raise
        event_bp = None
    app.register_blueprint(auth_bp)
    if volunteer_bp is not None:
        app.register_blueprint(volunteer_bp)
    app.register_blueprint(admin_bp)
    if student_bp is not None:
        app.register_blueprint(student_bp)
    if map_bp is not None:
        app.register_blueprint(map_bp)
    if ranking_bp is not None:
        app.register_blueprint(ranking_bp)
    if event_bp is not None:
        app.register_blueprint(event_bp)
    if notification_bp is not None:
        app.register_blueprint(notification_bp)

    # Frontend Page Routes - Project 2 Animated Login System as Initial Entry Point
    @app.route("/")
    @app.route("/login")
    @app.route("/register")
    def login_page():
        if current_user.is_authenticated:
            return redirect(url_for("dashboard_page"))
        return render_template("login.html")

    @app.route("/home")
    @app.route("/main")
    @app.route("/index.html")
    @app.route("/landing")
    def main_website():
        return render_template("index.html", user=current_user)

    @app.route("/welcome.html")
    @app.route("/welcome")
    def welcome_page():
        return render_template("welcome.html")

    @app.route("/login.css")
    def serve_login_css():
        parent_dir = os.path.dirname(os.path.abspath(__file__))
        if os.path.exists(os.path.join(parent_dir, "login.css")):
            return send_from_directory(parent_dir, "login.css")
        return send_from_directory(os.path.join(parent_dir, "static", "css"), "login.css")

    @app.route("/login.js")
    def serve_login_js():
        parent_dir = os.path.dirname(os.path.abspath(__file__))
        if os.path.exists(os.path.join(parent_dir, "login.js")):
            return send_from_directory(parent_dir, "login.js")
        return send_from_directory(os.path.dirname(parent_dir), "login.js")

    @app.route("/style.css")
    def serve_style():
        parent_dir = os.path.dirname(os.path.abspath(__file__))
        if os.path.exists(os.path.join(parent_dir, "style.css")):
            return send_from_directory(parent_dir, "style.css")
        return send_from_directory(os.path.dirname(parent_dir), "style.css")

    @app.route("/script.js")
    def serve_script():
        parent_dir = os.path.dirname(os.path.abspath(__file__))
        if os.path.exists(os.path.join(parent_dir, "script.js")):
            return send_from_directory(parent_dir, "script.js")
        return send_from_directory(os.path.dirname(parent_dir), "script.js")

    @app.route("/dashboard")
    def dashboard_page():
        return render_template(
            "dashboard.html",
            user=current_user,
            google_maps_api_key=os.environ.get("GOOGLE_MAPS_API_KEY", "")
        )

    @app.route("/api/config/maps")
    def maps_config():
        from flask import jsonify
        key = os.environ.get("GOOGLE_MAPS_API_KEY", "")
        return jsonify({"success": True, "apiKey": key})

    @app.route("/certificate/view/<volunteer_id>")
    def certificate_view(volunteer_id):
        profile = VolunteerProfile.query.filter_by(volunteer_id=volunteer_id).first_or_404()
        return render_template("certificate.html", profile=profile)

    # Public Overview Analytics
    @app.route("/api/analytics")
    def public_analytics():
        from routes.admin_routes import get_analytics # pyright: ignore[reportMissingImports]
        return get_analytics()

    # Favicon route
    @app.route("/favicon.ico")
    def favicon():
        svg = """<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='25' fill='#0D0E12'/><circle cx='50' cy='50' r='38' fill='none' stroke='#D5A900' stroke-width='6'/><path d='M32 58 C32 46, 50 30, 50 30 C50 30, 68 46, 68 58 C68 68, 58 74, 50 74 C42 74, 32 68, 32 58 Z' fill='#D5A900'/></svg>"""
        return app.response_class(svg, mimetype="image/svg+xml")

    # Health check
    @app.route("/health")
    def health():
        return {"status": "healthy", "service": "MAATRAM Platform", "version": "2.0.0"}

    return app

if __name__ == "__main__":
    app = create_app()
    with app.app_context():
        db.create_all()
    port = int(os.environ.get("PORT", 5000))
    print(f"\n==================================================")
    print(f" MAATRAM - Volunteer Management Platform running on:")
    print(f" http://localhost:{port}")
    print(f"==================================================\n")
    app.run(host="0.0.0.0", port=port, debug=True)
