import json
import os
import re
import urllib.error
import urllib.request
import uuid
from datetime import date
from typing import Optional
from dotenv import load_dotenv
from fastapi import FastAPI, Depends, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func
from sqlalchemy.orm import Session

load_dotenv()
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "").strip()
GROQ_MODEL = os.getenv("GROQ_MODEL", "qwen/qwen3.8-27b").strip()

from .database import Base, engine, get_db
from .models import User, Scheme, Application
from .schemas import RegisterRequest, LoginRequest, ApplyRequest, AIChatRequest
from .auth import hash_password, verify_password, create_access_token
from .sync_service import sync_schemes_from_portals, EXAM_PREP_RESOURCES

Base.metadata.create_all(bind=engine)

app = FastAPI(title="SetuOne AI API v3", version="3.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


def ensure_admin_user(db: Session):
    admin = db.query(User).filter(User.otr_id == "Prabhu").first()
    if not admin:
        admin = User(
            otr_id="Prabhu",
            full_name="Prabhu (Admin)",
            email="prabhu.admin@schemesetu.gov.in",
            mobile="9000000000",
            password_hash=hash_password("Prabhu@2026"),
            role="admin",
            state="Tamil Nadu",
            district="Chennai",
            occupation="Administrator",
        )
        db.add(admin)
        db.commit()


@app.on_event("startup")
def startup_tasks():
    db = next(get_db())
    try:
        ensure_admin_user(db)
        sync_schemes_from_portals(db)
    finally:
        db.close()


@app.post("/api/auth/register")
def register_user(payload: RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    otr_id = f"OTR-{uuid.uuid4().hex[:8].upper()}"
    user = User(
        otr_id=otr_id,
        full_name=payload.full_name,
        father_or_spouse_name=payload.father_or_spouse_name,
        date_of_birth=payload.date_of_birth,
        age=payload.age,
        gender=payload.gender,
        email=payload.email,
        mobile=payload.mobile,
        password_hash=hash_password(payload.password),
        role="user",
        state=payload.state,
        district=payload.district,
        residence_type=payload.residence_type,
        address=payload.address,
        pincode=payload.pincode,
        community_category=payload.community_category,
        annual_income=payload.annual_income,
        occupation=payload.occupation,
        education_qualification=payload.education_qualification,
        disability=payload.disability,
        aadhaar_last4=payload.aadhaar_last4,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token({"sub": str(user.id), "role": user.role, "otr_id": user.otr_id})
    return {"token": token, "user": serialize_user(user)}


@app.post("/api/auth/login")
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    ident = payload.identifier.strip()
    user = (
        db.query(User)
        .filter((User.otr_id == ident) | (User.email == ident) | (User.full_name == ident))
        .first()
    )
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid Username/OTR ID/Email or Password")

    token = create_access_token({"sub": str(user.id), "role": user.role, "otr_id": user.otr_id})
    return {"token": token, "user": serialize_user(user)}


def serialize_user(user: User):
    return {
        "id": user.id,
        "otr_id": user.otr_id,
        "full_name": user.full_name,
        "father_or_spouse_name": user.father_or_spouse_name,
        "date_of_birth": user.date_of_birth,
        "age": user.age,
        "gender": user.gender,
        "email": user.email,
        "mobile": user.mobile,
        "role": user.role,
        "state": user.state,
        "district": user.district,
        "residence_type": user.residence_type,
        "address": user.address,
        "pincode": user.pincode,
        "community_category": user.community_category,
        "annual_income": user.annual_income,
        "occupation": user.occupation,
        "education_qualification": user.education_qualification,
        "disability": user.disability,
        "aadhaar_last4": user.aadhaar_last4,
    }


def serialize_scheme(s: Scheme, today_iso: str) -> dict:
    is_active = True if not s.last_date else s.last_date >= today_iso
    return {
        "id": s.id,
        "external_id": s.external_id,
        "title": s.title,
        "source_portal": s.source_portal,
        "portal_url": s.portal_url,
        "item_type": s.item_type,
        "level": s.level,
        "state": s.state,
        "field_category": s.field_category,
        "benefit_summary": s.benefit_summary,
        "last_date": s.last_date,
        "is_active": is_active,
        "eligibility_rules": s.eligibility_rules,
        "required_documents": s.required_documents,
    }


@app.get("/api/schemes")
def list_schemes(
    status: str = "active",  # active | closed | all
    item_type: str = "all",  # scheme | exam | all
    field: str | None = None,
    state: str | None = None,
    db: Session = Depends(get_db),
):
    today_iso = date.today().isoformat()
    q = db.query(Scheme)
    if item_type and item_type != "all":
        q = q.filter(Scheme.item_type == item_type)
    if field and field != "All":
        q = q.filter(Scheme.field_category == field)
    if state and state != "All":
        q = q.filter(Scheme.state == state)

    rows = q.order_by(Scheme.id.asc()).all()
    results = []
    for s in rows:
        item = serialize_scheme(s, today_iso)
        if status == "active" and not item["is_active"]:
            continue
        if status == "closed" and item["is_active"]:
            continue
        results.append(item)
    return results


@app.get("/api/exam-prep")
def get_exam_prep():
    return EXAM_PREP_RESOURCES


@app.post("/api/schemes/sync")
def sync_schemes(db: Session = Depends(get_db)):
    return {"status": "ok", **sync_schemes_from_portals(db)}


@app.post("/api/applications")
def submit_application(
    payload: ApplyRequest,
    x_user_id: int = Header(...),
    db: Session = Depends(get_db),
):
    scheme = db.query(Scheme).filter(Scheme.id == payload.scheme_id).first()
    if not scheme:
        raise HTTPException(status_code=404, detail="Item not found")
    today_iso = date.today().isoformat()
    if scheme.last_date and scheme.last_date < today_iso:
        raise HTTPException(status_code=400, detail="Application deadline has ended.")
    user = db.query(User).filter(User.id == x_user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    existing = (
        db.query(Application)
        .filter(Application.user_id == user.id, Application.scheme_id == scheme.id)
        .first()
    )
    if existing:
        raise HTTPException(status_code=400, detail=f"Already submitted (Ref: {existing.reference_no})")

    ref_no = f"APP-{uuid.uuid4().hex[:8].upper()}"
    app_row = Application(
        reference_no=ref_no,
        user_id=user.id,
        scheme_id=scheme.id,
        field_category=scheme.field_category,
        form_data=payload.form_data,
        status="Submitted",
    )
    db.add(app_row)
    db.commit()
    db.refresh(app_row)
    return {
        "reference_no": app_row.reference_no,
        "status": app_row.status,
        "field_category": app_row.field_category,
        "scheme_title": scheme.title,
    }


@app.get("/api/applications/me")
def my_applications(x_user_id: int = Header(...), db: Session = Depends(get_db)):
    rows = (
        db.query(Application, Scheme)
        .join(Scheme, Application.scheme_id == Scheme.id)
        .filter(Application.user_id == x_user_id)
        .order_by(Application.submitted_at.desc())
        .all()
    )
    return [
        {
            "reference_no": a.reference_no,
            "scheme_id": s.id,
            "scheme_title": s.title,
            "item_type": s.item_type,
            "level": s.level,
            "state": s.state,
            "field_category": a.field_category,
            "status": a.status,
            "form_data": a.form_data or {},
            "submitted_at": a.submitted_at.isoformat(),
        }
        for a, s in rows
    ]


@app.get("/api/admin/analytics")
def admin_analytics(db: Session = Depends(get_db)):
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_applications = db.query(func.count(Application.id)).scalar() or 0
    total_schemes = db.query(func.count(Scheme.id)).filter(Scheme.item_type == "scheme").scalar() or 0
    total_exams = db.query(func.count(Scheme.id)).filter(Scheme.item_type == "exam").scalar() or 0

    rows = (
        db.query(Application.field_category, func.count(Application.id))
        .group_by(Application.field_category)
        .all()
    )
    by_field = [{"field_category": field, "count": count} for field, count in rows]

    recent_apps = (
        db.query(Application, User, Scheme)
        .join(User, Application.user_id == User.id)
        .join(Scheme, Application.scheme_id == Scheme.id)
        .order_by(Application.submitted_at.desc())
        .limit(100)
        .all()
    )

    return {
        "total_users": total_users,
        "total_applications": total_applications,
        "total_schemes": total_schemes,
        "total_exams": total_exams,
        "by_field": by_field,
        "applications": [
            {
                "reference_no": a.reference_no,
                "applicant_name": u.full_name,
                "otr_id": u.otr_id,
                "scheme_title": s.title,
                "item_type": s.item_type,
                "field_category": a.field_category,
                "status": a.status,
                "submitted_at": a.submitted_at.isoformat(),
            }
            for a, u, s in recent_apps
        ],
    }


def _check_eligibility(scheme: Scheme, profile: dict) -> bool:
    rules = scheme.eligibility_rules or {}
    if not rules:
        return True
    if "states" in rules and profile.get("state"):
        if profile["state"] not in rules["states"]:
            return False
    if "genders" in rules and profile.get("gender") and profile["gender"] != "Other":
        if profile["gender"] not in rules["genders"]:
            return False
    if "occupations" in rules and profile.get("occupation"):
        if profile["occupation"] not in rules["occupations"]:
            return False
    if "max_income" in rules and profile.get("annual_income") is not None:
        if profile["annual_income"] > rules["max_income"]:
            return False
    if "min_age" in rules and profile.get("age") is not None:
        if profile["age"] < rules["min_age"]:
            return False
    if "max_age" in rules and profile.get("age") is not None:
        if profile["age"] > rules["max_age"]:
            return False
    return True


def _call_groq_llm(system_prompt: str, user_message: str, history: Optional[list] = None) -> Optional[str]:
    if not GROQ_API_KEY:
        return None
    messages = [{"role": "system", "content": system_prompt}]
    for h in (history or [])[-6:]:
        role = h.get("role")
        content = h.get("text") or h.get("content")
        if role in ("user", "assistant") and content:
            messages.append({"role": role, "content": content})
    messages.append({"role": "user", "content": user_message})

    body = json.dumps({
        "model": GROQ_MODEL,
        "messages": messages,
        "temperature": 0.4,
        "max_tokens": 700,
    }).encode("utf-8")

    req = urllib.request.Request(
        "https://api.groq.com/openai/v1/chat/completions",
        data=body,
        headers={
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json",
            "User-Agent": "SetuOne-AI/3.0",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            return data["choices"][0]["message"]["content"].strip()
    except Exception:
        return None


@app.post("/api/ai/chat")
def ai_assistant_chat(
    payload: AIChatRequest,
    x_user_id: Optional[int] = Header(default=None),
    db: Session = Depends(get_db),
):
    msg = payload.message.strip()
    lower = msg.lower()
    today_iso = date.today().isoformat()

    user = db.query(User).filter(User.id == x_user_id).first() if x_user_id else None
    all_rows = db.query(Scheme).order_by(Scheme.id.asc()).all()
    active_items = [s for s in all_rows if not s.last_date or s.last_date >= today_iso]
    active_schemes = [s for s in active_items if s.item_type == "scheme"]
    active_exams = [s for s in active_items if s.item_type == "exam"]

    # Build profile from logged-in user or message hints
    profile = {}
    if user:
        profile = {
            "name": user.full_name,
            "state": user.state,
            "gender": user.gender,
            "occupation": user.occupation,
            "annual_income": user.annual_income,
            "age": user.age,
            "education": user.education_qualification,
            "category": user.community_category,
        }

    # Extract simple hints from message if user mentions them
    for st in ["Tamil Nadu", "Karnataka", "Kerala", "Maharashtra", "Andhra Pradesh", "Telangana", "Uttar Pradesh", "Rajasthan", "Gujarat", "West Bengal"]:
        if st.lower() in lower:
            profile["state"] = st
    if any(w in lower for w in ["female", "woman", "women", "girl"]):
        profile["gender"] = "Female"
    elif any(w in lower for w in ["male", "boy", "man"]):
        profile["gender"] = "Male"
    if "farmer" in lower or "agriculture" in lower:
        profile["occupation"] = "Farmer"
    elif "student" in lower or "college" in lower or "scholarship" in lower:
        profile["occupation"] = "Student"
    age_match = re.search(r"\b(\d{2})\s*(?:year|yr|yrs|years)\b", lower)
    if age_match:
        profile["age"] = int(age_match.group(1))

    # Determine suggested_items & fallback reply
    suggested = []
    quick_prompts = ["Which schemes am I eligible for?", "Show Central schemes", "Live Govt Exams", "Exam Prep Syllabus"]
    fallback_reply = ""

    if any(k in lower for k in ["eligible", "eligibility", "for me", "my scheme", "recommend", "qualify"]):
        eligible_schemes = [s for s in active_schemes if _check_eligibility(s, profile)]
        eligible_exams = [s for s in active_exams if _check_eligibility(s, profile)]
        suggested = eligible_schemes[:4] + eligible_exams[:2]
        who = f"based on your profile ({profile.get('state', 'All India')}, {profile.get('occupation', 'Citizen')})" if profile else "across Central & State portals"
        fallback_reply = (
            f"I checked {len(active_schemes)} live welfare schemes and {len(active_exams)} active govt exams {who}.\n\n"
            f"You match **{len(eligible_schemes)} welfare schemes** and **{len(eligible_exams)} government exams**! "
            f"Here are the top recommendations below."
        )
        quick_prompts = ["Show my documents checklist", "Live Govt Exams", "TNPSC & SSC Syllabus"]
    elif any(k in lower for k in ["syllabus", "prep", "prepare", "mock", "pattern", "study", "ncert"]):
        matched_syl = [
            s for s in EXAM_PREP_RESOURCES["syllabus"]
            if any(tok in s["exam"].lower() or tok in s["subject"].lower() for tok in lower.split() if len(tok) > 2)
        ] or EXAM_PREP_RESOURCES["syllabus"][:4]
        lines = [f"• **{s['exam']}** — {s['subject']} ({len(s['topics'])} key modules)" for s in matched_syl]
        fallback_reply = (
            "Here are the official-aligned exam preparation modules available in **4. Exam Prep**:\n\n"
            + "\n".join(lines)
        )
        quick_prompts = ["Show active Govt Exams", "How to apply for UPSC/SSC?", "Welfare schemes for students"]
    else:
        tokens = [t for t in re.findall(r"[a-z0-9]+", lower) if len(t) > 2 and t not in {"show", "all", "the", "for", "and", "with", "what", "are", "live", "schemes", "scheme", "exams", "exam", "give", "list", "about", "tell"}]
        scored = []
        for s in active_items:
            hay = f"{s.title} {s.level} {s.state} {s.field_category} {s.benefit_summary} {s.source_portal}".lower()
            score = sum(1 for t in tokens if t in hay)
            if "exam" in lower and s.item_type == "exam":
                score += 1
            if "scheme" in lower and s.item_type == "scheme":
                score += 1
            if "central" in lower and s.level == "Central":
                score += 2
            if "state" in lower and s.level == "State":
                score += 2
            if score > 0:
                scored.append((score, s))
        scored.sort(key=lambda x: x[0], reverse=True)
        suggested = [s for _, s in scored[:5]] or active_schemes[:3]
        fallback_reply = (
            f"I found **{len(suggested)}** live official match(es) on SetuOne AI. "
            "You can click any card below to view official details or apply directly."
        )

    # Build compact live catalog context for Groq LLM
    catalog_lines = [
        f"- [{s.item_type.upper()} | {s.level} | {s.state} | {s.field_category} | Last Date: {s.last_date}] {s.title}: {s.benefit_summary} (Docs: {', '.join(s.required_documents or [])})"
        for s in active_items
    ]
    prep_lines = [f"- {s['exam']}: {s['subject']} ({', '.join(s['topics'][:3])})" for s in EXAM_PREP_RESOURCES["syllabus"]]
    system_prompt = (
        "You are SetuOne AI Assistant for an Indian Citizen Welfare & Government Exam Portal.\n"
        "Answer concisely, accurately, and politely using the live portal catalog below. Use bullet points and bold text where helpful.\n"
        f"User Profile: {json.dumps(profile) if profile else 'Guest (not logged in)'}\n\n"
        "Live Welfare Schemes & Govt Exams:\n" + "\n".join(catalog_lines) + "\n\n"
        "Exam Prep Modules:\n" + "\n".join(prep_lines)
    )

    groq_reply = _call_groq_llm(system_prompt, msg, payload.history)
    final_reply = groq_reply if groq_reply else fallback_reply

    return {
        "reply": final_reply,
        "model": GROQ_MODEL if groq_reply else "local-fallback",
        "suggested_items": [serialize_scheme(s, today_iso) for s in suggested],
        "quick_prompts": quick_prompts,
    }
