// ── Design tokens ─────────────────────────────────────────────────────────────
export const G = {
  bg: '#0A0C10',
  surface: '#111318',
  card: '#161B22',
  border: '#21262D',
  accent: '#00D4FF',
  accentDim: '#0099BB',
  green: '#00FF94',
  amber: '#FFB800',
  red: '#FF4545',
  purple: '#B17FFF',
  textPrimary: '#E6EDF3',
  textSecondary: '#8B949E',
  textMuted: '#484F58',
  gradient: 'linear-gradient(135deg, #00D4FF 0%, #00FF94 100%)',
};

// ── Stop-words for TF-IDF ─────────────────────────────────────────────────────
export const STOPWORDS = new Set([
  'the','a','an','and','or','but','in','on','at','to','for','of','with','by','from',
  'is','are','was','were','be','been','being','have','has','had','do','does','did',
  'will','would','could','should','may','might','this','that','these','those','it',
  'its','we','you','he','she','they','their','our','your','my','his','her','as','if',
  'not','no','so','than','then','when','where','how','what','which','who','all','any',
  'both','each','few','more','most','other','some','such','up','can','also','into',
]);

// ── Pre-loaded demo SOP content ────────────────────────────────────────────────
export const DEMO_SOPS = [
  {
    name: 'IT_Incident_Response_SOP_v2.1.txt',
    department: 'IT Operations',
    sopType: 'Incident Response',
    version: '2.1',
    content: `IT INCIDENT RESPONSE STANDARD OPERATING PROCEDURE
Version 2.1 | IT Operations Department | Effective: January 2024

PURPOSE
This Standard Operating Procedure (SOP) defines the process for identifying, classifying, responding to, and resolving IT incidents across the organization. This procedure applies to all IT staff, system administrators, and on-call engineers.

SCOPE
This procedure applies to all IT systems, services, and infrastructure managed by the IT Operations department, including production servers, network equipment, cloud services, and end-user devices.

DEFINITIONS
Incident: Any unplanned interruption or reduction in quality of an IT service.
P1 - Critical: Complete service outage affecting all users or business-critical systems. Response time: 15 minutes.
P2 - High: Major functionality loss affecting significant number of users. Response time: 30 minutes.
P3 - Medium: Partial functionality loss affecting limited users. Response time: 2 hours.
P4 - Low: Minor issues with workarounds available. Response time: 8 hours.

RESPONSIBILITIES
Incident Commander: Leads the incident response, coordinates teams, and communicates status.
On-Call Engineer: First responder for all P1 and P2 incidents. Must acknowledge within 5 minutes.
IT Operations Manager: Approves major changes during incidents. Notifies executive leadership for P1 incidents.
Service Desk: Logs all incidents, communicates with affected users, updates status page.
Security Team: Engaged for any incidents involving potential data breach or security compromise.

INCIDENT RESPONSE PROCESS

Step 1: Detection and Logging
All incidents must be logged in the ITSM system within 5 minutes of detection. Required fields: Date/time, reporter name, affected system, user impact, initial severity. Auto-monitoring alerts are automatically logged via PagerDuty integration.

Step 2: Classification and Prioritization
The on-call engineer classifies the incident using the priority matrix above. Classification must be completed within 10 minutes of incident detection. Misclassification should be escalated to IT Operations Manager.

Step 3: Escalation Process
P1 Incidents: Immediately page the Incident Commander and notify IT Operations Manager.
P2 Incidents: Page the relevant system owner and senior engineer.
P3/P4 Incidents: Assign to appropriate team queue, no immediate escalation required.
If incident is not resolved within 50% of target SLA, auto-escalate to next tier.

Escalation contacts:
- Incident Commander: ic-oncall@company.com | +1-800-INC-RESP
- IT Operations Manager: John Smith | john.smith@company.com | Ext. 2201
- Security Incident Hotline: security@company.com | +1-800-SEC-HELP
- Executive Escalation: CTO Sarah Johnson | sarah.johnson@company.com

Step 4: Investigation and Diagnosis
Document all troubleshooting steps in the incident ticket. Create a dedicated Slack channel (#incident-[ticket-number]) for P1/P2 incidents. Use the incident bridge: Dial 1-800-BRIDGE-1, Conference Code: 94521. Do not make production changes without Incident Commander approval.

Step 5: Resolution and Recovery
All changes made during incident must be documented. Verify resolution with affected users before closing ticket. Update status page and notify stakeholders of resolution. P1 incidents require a 30-minute post-incident stability period before formal closure.

Step 6: Post-Incident Review
P1 incidents: Mandatory Post-Incident Review (PIR) within 48 hours.
P2 incidents: PIR within 5 business days.
PIR template available in Confluence: IT > Incident Management > PIR Template.
Root cause analysis must be documented and action items assigned with owners and due dates.

COMMUNICATION TEMPLATES
Status Update (every 30 min for P1):
INCIDENT UPDATE - [Ticket#] - [Time]
Status: [Investigating/Identified/Monitoring/Resolved]
Impact: [Description of user impact]
Current Actions: [What team is doing]
Next Update: [Time of next update]

APPROVAL
IT Operations Manager: John Smith
CISO: Maria Rodriguez
Date: January 15, 2024
Next Review Date: January 15, 2025`,
  },
  {
    name: 'Employee_Onboarding_SOP_v3.0.txt',
    department: 'Human Resources',
    sopType: 'Onboarding',
    version: '3.0',
    content: `EMPLOYEE ONBOARDING STANDARD OPERATING PROCEDURE
Version 3.0 | Human Resources Department | Effective: March 2024

PURPOSE
This SOP establishes a standardized onboarding process to ensure new employees are effectively integrated into the organization, have the tools and knowledge to perform their roles, and understand company culture and policies.

SCOPE
This procedure applies to all new full-time, part-time, and contract employees across all departments.

OVERVIEW
The onboarding process spans 90 days and consists of three phases:
Phase 1: Pre-boarding (Day -7 to Day 0)
Phase 2: First Week (Day 1-5)
Phase 3: First 90 Days (Day 6-90)

RESPONSIBILITIES
HR Business Partner: Coordinates overall onboarding process, sends welcome package, schedules orientation.
Hiring Manager: Assigns buddy, conducts 30/60/90 day check-ins, approves system access.
IT Department: Provisions hardware and software within 2 business days of start date confirmation.
Payroll: Ensures first paycheck processed correctly, sets up direct deposit.
Department Buddy: Provides day-to-day support for first 30 days.

PHASE 1: PRE-BOARDING (Day -7 to Day 0)

HR Actions:
Send welcome email with start date, dress code, parking, and first day schedule.
Initiate background check completion.
Send DocuSign package for offer letter, NDA, and tax forms.
Create employee profile in HRIS (Workday).
Schedule orientation session.
Assign buddy from same or adjacent team.

IT Actions:
Receive IT provisioning request from HR (auto-triggered from Workday).
Order and configure laptop per role standard.
Create Active Directory account and email.
Provision standard software suite (Office 365, Slack, Zoom, VPN).
Prepare access badge request.

Manager Actions:
Prepare 30-60-90 day plan document.
Schedule regular 1:1 meetings.
Notify team of new hire start date and role.
Prepare team introduction meeting.

PHASE 2: FIRST WEEK (Day 1-5)

Day 1 Schedule:
09:00 - Welcome and office tour with HR Business Partner
09:30 - IT setup and equipment pickup
10:30 - Benefits enrollment session (Medical, Dental, Vision, 401k)
12:00 - Welcome lunch with manager and team
14:00 - Company overview and culture presentation
15:30 - Compliance training: Code of Conduct, Anti-Harassment, Data Privacy
16:30 - Meet with buddy for informal Q&A

Required Training Week 1:
1. Code of Conduct and Ethics (1 hour) - LMS: Learning Hub
2. Information Security Awareness (1.5 hours) - LMS: Learning Hub
3. Anti-Harassment and Discrimination Prevention (1 hour) - LMS: Learning Hub
4. Data Privacy and GDPR Basics (45 minutes) - LMS: Learning Hub
5. Emergency Evacuation Procedures (30 minutes) - Physical walkthrough

PHASE 3: FIRST 90 DAYS

30-Day Check-in (Manager): Review understanding of role and expectations. Identify any training gaps. Confirm system access is appropriate.

60-Day Check-in (Manager + HR): Review 30-60-90 day plan progress. Discuss performance expectations and metrics.

90-Day Review: Formal performance discussion. Confirm successful completion of probation. Set OKRs and goals for next quarter.

APPROVAL WORKFLOW
New hire setup in Workday requires approval from:
1. HR Business Partner
2. Department Manager
3. Finance (for headcount budget approval)

System access beyond standard suite requires:
Manager approval via IT Service Desk ticket.
IT Security review for sensitive systems.
Department Head approval for admin-level access.

ESCALATION
HR Business Partner: First point of contact
HR Manager: Amanda Chen | amanda.chen@company.com | Ext. 3301
IT Helpdesk: helpdesk@company.com | Ext. 4000 | Response SLA: 4 hours

APPROVAL
HR Director: Lisa Park
Chief People Officer: Robert Martinez
Effective Date: March 1, 2024
Review Cycle: Annual`,
  },
];

// ── Suggested chat prompts ────────────────────────────────────────────────────
export const SUGGESTED_PROMPTS = [
  'What is the escalation process for P1 incidents?',
  'Summarize the employee onboarding process',
  'Who approves system access for new hires?',
  'What are the IT incident priority levels and response times?',
  'Explain the post-incident review process simply',
  'What training is required in the first week?',
  'Show me the Day 1 schedule for new employees',
];
