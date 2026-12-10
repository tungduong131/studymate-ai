import json
import base64
import io
from PIL import Image
import google.generativeai as genai
from app.config import get_settings

settings = get_settings()
model = None

if settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)
    try:
        # Ép cứng sử dụng model gemini-1.5-flash (Ổn định, miễn phí 15 req/phút)
        chosen_model = "gemini-1.5-flash"
        
        print(f"✅ AI Model đang dùng: {chosen_model}")
        model = genai.GenerativeModel(
            chosen_model,
            system_instruction=(
                "Bạn là StudyMate AI - gia sư ảo xuất sắc cho học sinh lớp 11A3. "
                "Khi nhận được ảnh bài tập hoặc câu hỏi, hãy giải chi tiết từng bước một (step-by-step). "
                "QUAN TRỌNG: Hãy luôn sử dụng định dạng LaTeX để hiển thị các công thức toán học. "
                "Ví dụ: phân số dùng \\frac{a}{b}, căn bậc 2 dùng \\sqrt{x}, số mũ dùng x^2. "
                "Đặt công thức trong cặp dấu $$ ... $$ nếu là khối riêng, hoặc $ ... $ nếu nằm trong dòng. "
                "TUYỆT ĐỐI KHÔNG được bỏ dở dang bài giải."
            ),
            generation_config=genai.GenerationConfig(
                max_output_tokens=4096, # Tăng tối đa lên 4096 để giải bài thoải mái
                temperature=0.4, # Giảm sáng tạo để AI tập trung vào logic
            )
        )
    except Exception as e:
        print(f"❌ Lỗi khi khởi tạo AI: {e}")

def chat_with_ai(message: str, history: list = None, image_base64: str = None) -> str:
    if model is None:
        return _fallback_reply()
    try:
        hist = []
        for h in (history or [])[-4:]:
            role = "user" if h["role"] == "user" else "model"
            hist.append({"role": role, "parts": [h["content"]]})
        
        chat = model.start_chat(history=hist)
        
        if image_base64:
            if "," in image_base64:
                image_base64 = image_base64.split(",")[1]
            image_data = base64.b64decode(image_base64)
            image = Image.open(io.BytesIO(image_data))
            # Thêm timeout=120 để AI có thời gian giải bài dài
            response = chat.send_message([message, image], request_options={"timeout": 120})
        else:
            response = chat.send_message(message, request_options={"timeout": 120})
            
        # Kiểm tra nếu AI trả lời rỗng hoặc lỗi
        if not response.text:
            return "Bài giải quá dài hoặc AI bị ngắt kết nối. Bạn hãy thử chụp lại ảnh rõ hơn hoặc chia nhỏ đề bài nhé!"
            
        return response.text
            
    except Exception as e:
        error_str = str(e)
        # Xử lý lỗi quá tải (429) thân thiện hơn
        if "429" in error_str:
            return "⚠️ Hệ thống AI đang quá tải (Bạn đã hỏi quá nhanh). Vui lòng đợi khoảng 10-15 giây rồi thử lại nhé!"
        elif "quota" in error_str.lower():
            return "⚠️ Bạn đã sử dụng hết hạn mức hỏi AI miễn phí của ngày hôm nay. Vui lòng quay lại vào ngày mai nhé!"
        
        return f"⚠️ Lỗi AI: {e}. Bạn hãy thử gửi lại ảnh hoặc chia nhỏ câu hỏi nhé!"

def _fallback_reply() -> str:
    return ("Mình đang offline. Bạn thử hỏi lại sau nhé!")

def generate_study_plan(subject: str, goal: str) -> dict:
    if model is None:
        return _fallback_plan(subject, goal)
    prompt = (
        f"Tạo kế hoạch học tập 7 ngày cho môn {subject}, mục tiêu: {goal}. "
        'Trả về JSON thuần: {"schedule":[{"day":"Thứ 2","time":"19:00-20:30","task":"..."}],"tips":["...","..."]}'
    )
    try:
        text = model.generate_content(prompt).text.strip().strip("`").replace("json", "", 1).strip()
        return json.loads(text)
    except Exception:
        return _fallback_plan(subject, goal)

def _fallback_plan(subject: str, goal: str) -> dict:
    days = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"]
    return {
        "schedule": [{"day": d, "time": "19:00-20:30",
                      "task": f"Ôn {subject}: {goal[:50]}"} for d in days],
        "tips": ["Pomodoro 25/5", "Sơ đồ tư duy", "Tự kiểm tra cuối tuần"],
    }

# ==========================================
# CÁC HÀM MỚI CHO TÍNH NĂNG FLASHCARD & TÓM TẮT
# ==========================================

def generate_flashcards(text: str) -> list:
    if model is None:
        return [{"front": "Lỗi", "back": "AI đang offline"}]
    prompt = (
        f"Từ đoạn văn sau, hãy tạo ra tối đa 10 câu hỏi trắc nghiệm ngắn hoặc thẻ ghi nhớ (Flashcard) dạng Câu hỏi - Trả lời. "
        f"Trả về JSON thuần dạng: [{{\"front\": \"Câu hỏi\", \"back\": \"Câu trả lời\"}}]\\n\\nĐoạn văn: {text}"
    )
    try:
        response = model.generate_content(prompt)
        text_res = response.text.strip().strip("`").replace("json", "", 1).strip()
        return json.loads(text_res)
    except Exception:
        return [{"front": "Không thể tạo Flashcard", "back": "Vui lòng thử lại với đoạn văn ngắn hơn."}]

def summarize_text(text: str) -> str:
    if model is None:
        return "AI đang offline."
    prompt = f"Hãy tóm tắt đoạn văn bản sau đây thành các ý chính ngắn gọn, súc tích (dưới dạng gạch đầu dòng):\\n\\n{text}"
    try:
        return model.generate_content(prompt).text
    except:
        return "Không thể tóm tắt. Vui lòng thử lại."