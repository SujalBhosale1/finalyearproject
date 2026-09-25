import sys
import logging
from typing import List

logger = logging.getLogger(__name__)

def safe_print(text: str):
    try:
        print(text)
    except UnicodeEncodeError:
        print(text.encode("ascii", "ignore").decode("ascii"))

class AlertNotifier:
    @staticmethod
    async def send_system_alert(detection_id: str, severity: str, message: str) -> List[str]:
        """
        Simulates dispatching alerts to emergency contacts through multiple channels.
        In a production system, this connects to SMTP, Twilio SMS, or push notification APIs.
        """
        channels = ["dashboard"]
        
        # Color coding console output for clear demonstration during development
        log_msg = f"[ALERT TRIGGERED - {severity.upper()}] Detection ID: {detection_id} | Msg: {message}"
        if severity.upper() in ["HIGH", "CRITICAL"]:
            logger.critical(log_msg)
            safe_print(f"\033[91m{log_msg}\033[0m")  # Visual Red Alert in console
            
            # Send Mock Email and SMS
            await AlertNotifier._send_mock_email(detection_id, severity, message)
            channels.append("email")
            
            await AlertNotifier._send_mock_sms(detection_id, severity, message)
            channels.append("sms")
        else:
            logger.warning(log_msg)
            safe_print(f"\033[93m{log_msg}\033[0m")  # Visual Yellow Alert in console
            
            await AlertNotifier._send_mock_email(detection_id, severity, message)
            channels.append("email")
            
        return channels

    @staticmethod
    async def _send_mock_email(detection_id: str, severity: str, message: str):
        safe_print("----------------------------------------------------------------------")
        safe_print(f"[EMAIL] EMAIL DISPATCH SYSTEM")
        safe_print(f"TO: Emergency Disaster Response Team <emergency@forestfire.gov>")
        safe_print(f"SUBJECT: WARNING - [{severity.upper()}] Forest Fire Activity Detected")
        safe_print(f"BODY: Alert for Event ID: {detection_id}\nDetails: {message}\n")
        safe_print("----------------------------------------------------------------------")

    @staticmethod
    async def _send_mock_sms(detection_id: str, severity: str, message: str):
        safe_print("----------------------------------------------------------------------")
        safe_print(f"[SMS] SMS DISPATCH SYSTEM")
        safe_print(f"TO: On-Duty Forest Ranger (+1-555-FIRE-ALERT)")
        safe_print(f"SMS: [ALERT] {severity.upper()} fire hazard detected. Event ID: {detection_id[:6]}. Details: {message}")
        safe_print("----------------------------------------------------------------------")

