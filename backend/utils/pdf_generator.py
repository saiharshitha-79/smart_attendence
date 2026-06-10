import os
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors

def generate_attendance_report(logs, users, filename="attendance_report.pdf"):
    # Create the reports directory if it doesn't exist
    os.makedirs("reports", exist_ok=True)
    filepath = os.path.join("reports", filename)
    
    doc = SimpleDocTemplate(filepath, pagesize=letter)
    elements = []
    styles = getSampleStyleSheet()
    
    # Title
    elements.append(Paragraph("Weekly Attendance Report", styles['Title']))
    elements.append(Spacer(1, 12))
    
    # Map user info
    user_map = {u.id: u for u in users}
    
    # Table Data
    data = [["Log ID", "Employee ID", "Name", "Department", "Time", "Status"]]
    for log in logs:
        user = user_map.get(log.user_id)
        if user:
            status = "Verified" if log.liveness_score >= 0.5 else "Spoof Alert"
            row = [
                str(log.id), 
                user.employee_id, 
                user.name, 
                user.department, 
                log.timestamp.strftime("%Y-%m-%d %H:%M"), 
                status
            ]
            data.append(row)
            
    # Styling the table
    t = Table(data)
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#3b82f6")),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
        ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    
    elements.append(t)
    doc.build(elements)
    
    return filepath
