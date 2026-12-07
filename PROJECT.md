
# CareerFlow AI — Job Search Intelligence Engine

## 1. Project Overview

CareerFlow AI is an AI-powered career management platform
that helps job seekers manage, analyze, and improve their
entire job search journey.

The platform combines job application tracking, referral
management, resume intelligence, interview preparation,
job-search analytics, and personalized AI recommendations
within a single application.

It is not simply a job tracker, resume analyzer, or chatbot.

Its primary differentiator is the Job Search Intelligence
Engine, which uses actual application history, resume
information, referral activity, and interview performance
to generate personalized and actionable recommendations.

## 2. Project Objectives

### Product Objectives

- Centralize job applications and referral management.
- Help users track application progress and outcomes.
- Manage referral contacts and follow-up schedules.
- Identify gaps between resumes and job requirements.
- Provide personalized interview preparation.
- Analyze job-search performance using actual data.
- Generate actionable AI-powered career recommendations.
- Deliver a functional, secure, and deployable application.

### Engineering Objectives

Demonstrate practical experience in:

- Backend engineering.
- REST API development.
- Relational database design.
- Authentication and authorization.
- Request validation and error handling.
- Database queries and relationships.
- API testing and debugging.
- Full-stack integration.
- Generative AI integration.
- Structured AI outputs.
- Data-driven analytics.
- Application deployment.

## 3. Technology Stack

### Backend

- JavaScript
- Node.js
- Express.js
- REST APIs

### Database

- PostgreSQL
- Prisma ORM
- Prisma migrations

### Validation

- Zod

### Authentication

- JWT
- bcrypt

### Frontend

- React.js
- Vite
- JavaScript
- CSS

### AI Integration

- OpenAI API or compatible LLM API
- Prompt engineering
- Structured JSON outputs
- Zod-based output validation

### Testing

- Postman
- Node.js test runner
- Supertest

### Development Tools

- VS Code
- Git
- GitHub
- Environment variables

### Deployment

- Hosted backend
- Hosted PostgreSQL database
- Hosted frontend

Deployment providers will be selected later.

## 4. Core Feature — Job Application Management

Users should be able to create, view, update, delete,
search, filter, and manage job applications.

### Application Information

Each application should support relevant information
such as:

- Company name
- Job title
- Job description
- Job posting URL
- Job ID
- Location
- Application date
- Application deadline
- Application status
- Application source
- Notes
- Associated resume version
- Created timestamp
- Updated timestamp

The exact database fields should be finalized
incrementally based on existing implementation and
actual requirements.

### Application Statuses

Support application stages such as:

- Interested
- Applied
- Online Assessment
- Technical Interview
- HR Interview
- Offer Received
- Rejected
- Withdrawn

### Functional Requirements

- Create a new job application.
- Retrieve all applications.
- Retrieve an individual application.
- Update application details.
- Delete an application.
- Filter applications by status.
- Search applications by company or role.
- Sort applications by relevant dates.
- Track application status changes.
- Maintain application activity history.

### Backend Requirements

- RESTful API endpoints.
- Request body and parameter validation.
- Appropriate HTTP status codes.
- Consistent response structures.
- Centralized error handling.
- Database persistence.
- Manual and automated testing.

## 5. Core Feature — Referral and Follow-up Management

Referral management is a core feature of CareerFlow AI,
not an optional enhancement.

Users should be able to manage professional contacts
associated with their job applications.

### Referral Information

- Contact name
- Company
- Designation
- LinkedIn profile URL
- Contact information, if available
- Associated job application
- Referral status
- Initial contact date
- Last contacted date
- Next follow-up date
- Follow-up count
- Notes

### Referral Statuses

- Identified
- Connection Requested
- Connected
- Referral Requested
- Awaiting Response
- Referral Received
- Declined
- Closed

### Functional Requirements

- Add a referral contact.
- View referral contacts.
- Update referral information.
- Delete referral records.
- Associate referrals with job applications.
- Support multiple referral contacts per application.
- Track communication history.
- Record follow-up attempts.
- Increment follow-up count when appropriate.
- Reschedule the next follow-up date.
- Filter referrals by status.
- Identify contacts requiring follow-up.

### Follow-up Classification

The system should identify:

- Upcoming follow-ups
- Follow-ups due today
- Overdue follow-ups
- Completed follow-ups

Users should be able to update the next follow-up date
after contacting someone.

Initially, reminders should be displayed within the
application dashboard.

Email notifications and automated reminders may be
introduced later if useful.

### Database Design

Prefer a separate referral entity associated with
job applications rather than storing all referral
information directly inside the application record.

This should support multiple contacts and communication
history without unnecessary duplication.

Finalize the relationships when implementing this feature.

## 6. Core Feature — Authentication and Authorization

The platform should support multiple users securely.

### Functional Requirements

- User registration.
- User login.
- User logout.
- Password hashing.
- JWT-based authentication.
- Protected API routes.
- User-specific data access.

### Security Requirements

- Never store plaintext passwords.
- Validate authentication credentials.
- Protect private application and referral records.
- Ensure users can access only their own records.
- Validate resource ownership.
- Handle expired or invalid tokens appropriately.
- Keep authentication secrets in environment variables.

Authentication must be implemented before exposing
private user-data functionality publicly.

## 7. Core Feature — Resume Intelligence

Users should be able to manage resume information
and associate resumes with job applications.

### Initial Implementation

Start with manually supplied resume text to establish
the AI analysis workflow.

### Expanded Implementation

- Upload resume documents.
- Extract text from supported resume formats.
- Identify skills and experience.
- Create structured resume information.
- Store resume versions.
- Associate resume versions with applications.

### Resume Information

Structured resume data may include:

- Technical skills
- Professional experience
- Projects
- Education
- Certifications
- Tools and technologies

### Requirements

- Validate uploaded documents.
- Handle extraction failures.
- Preserve the original resume information.
- Never invent qualifications or professional experience.
- Protect sensitive resume data.

## 8. Core AI Feature — Resume and Job Match Engine

Users should be able to compare their resume against
a specific job description.

The backend should analyze the supplied information
using an LLM API and return structured results.

### Input

- Resume text or selected resume version.
- Job description.
- Relevant application context, when available.

### Expected Output

- Approximate match score.
- Matching technical skills.
- Missing technical skills.
- Relevant experience.
- Supporting resume evidence.
- Experience gaps.
- Recommended resume improvements.
- Suggested preparation topics.
- Actionable next steps.

### Example Output

Match Score: 76%

Matching Skills:
- JavaScript
- Node.js
- SQL

Missing Skills:
- Docker
- Redis
- AWS

Recommended Actions:
- Highlight relevant backend API experience.
- Improve project descriptions.
- Strengthen deployment knowledge.

### Engineering Requirements

- Define a structured response schema.
- Validate AI-generated output.
- Handle incomplete or invalid AI responses.
- Handle API errors and timeouts.
- Store analysis results where appropriate.
- Associate analyses with job applications.

Match scores must be based on defined evaluation
criteria and supporting evidence.

A match score is an approximate compatibility assessment,
not a probability of receiving an interview or job offer.

## 9. Core AI Feature — Application-Specific Assistance

The AI should generate personalized assistance using
the context of a particular job application.

### Available Context

- User resume.
- Job description.
- Company and role information.
- Application status.
- Relevant referral information.
- Previous application history, where useful.

### AI-Generated Assistance

- Tailored resume suggestions.
- Relevant resume bullet improvements.
- Cover letter drafts.
- Technical interview questions.
- HR interview questions.
- Skill-gap analysis.
- Preparation recommendations.
- Application strategy.
- Personalized referral and follow-up message drafts.

AI-generated content must remain grounded in actual
user information.

Never fabricate experience, achievements, qualifications,
or previous interactions.

Messages should initially be generated as drafts,
not automatically sent to external contacts.

## 10. Core AI Feature — Interview Preparation and Simulation

Users should be able to prepare for interviews based
on their target role and experience level.

### Initial Implementation

Generate 5–7 relevant interview questions using:

- Job description.
- Target role.
- Experience level.
- Resume information.

Include technical and HR questions.

### Expanded Implementation

Build an interactive AI interview simulator.

Users should be able to configure:

- Target role.
- Experience level.
- Interview type.
- Company type.
- Relevant technologies.

### Interview Workflow

1. Create an interview session.
2. Generate an interview question.
3. Accept the user's answer.
4. Evaluate the answer.
5. Provide structured feedback.
6. Identify missing concepts.
7. Generate the next question.
8. Store interview progress.
9. Generate a final performance report.

### Evaluation Criteria

- Technical understanding.
- Accuracy.
- Completeness.
- Communication.
- Problem-solving ability.
- Relevant examples.

### Performance Report

The report should include:

- Overall performance.
- Technical knowledge assessment.
- Communication assessment.
- Strong areas.
- Weak areas.
- Recurring skill gaps.
- Recommended learning topics.

Evaluation scores should be presented as approximate
assessments, not objective measurements of ability.

## 11. Core Feature — Dashboard and Analytics

The dashboard should provide a consolidated view
of the user's job-search progress.

### Application Analytics

- Total applications.
- Applications by status.
- Applications over time.
- Interview count.
- Offer count.
- Rejection count.
- Response rate.
- Interview conversion rate.

### Referral Analytics

- Total referral contacts.
- Pending referral requests.
- Successful referrals.
- Upcoming follow-ups.
- Follow-ups due today.
- Overdue follow-ups.
- Referral outcomes.

### AI and Interview Analytics

- Previous resume analyses.
- Frequently missing skills.
- Interview practice history.
- Recurring weak topics.
- Interview preparation progress.

### Dashboard Requirements

- Calculate statistics from actual database records.
- Define how each metric is calculated.
- Handle empty datasets.
- Avoid misleading percentages.
- Distinguish measured data from AI-generated insights.
- Provide useful filters where appropriate.

Traditional backend logic and database queries should
calculate factual statistics.

AI should interpret those statistics and provide
recommendations rather than invent numerical results.

## 12. Main Differentiator — Job Search Intelligence Engine

The Job Search Intelligence Engine connects the
platform's individual features into a personalized
career intelligence system.

### Data Sources

- Job application history.
- Application outcomes.
- Resume versions.
- Job descriptions.
- Resume analysis results.
- Referral activity.
- Interview practice history.
- Identified skill gaps.
- Application analytics.

### Functional Requirements

The intelligence engine should help users:

- Identify recurring skill gaps across applications.
- Understand which role categories receive more responses.
- Compare outcomes across different application approaches.
- Identify potentially effective resume versions.
- Understand referral activity and outcomes.
- Prioritize upcoming follow-ups.
- Identify interview preparation weaknesses.
- Receive personalized career improvement recommendations.

### Example Recommendations

- Node.js and SQL appear frequently in your target roles.
  Prioritize strengthening these skills.

- Docker appears repeatedly in job descriptions where
  your resume has limited supporting evidence.

- Three referral contacts have overdue follow-ups.

- Your interview practice indicates recurring difficulty
  with authentication and database indexing.

### Intelligence Requirements

- Retrieve relevant user data from PostgreSQL.
- Calculate factual metrics using backend logic.
- Provide relevant context to the LLM.
- Generate structured recommendations.
- Explain the evidence behind recommendations.
- Distinguish measured patterns from AI hypotheses.
- Avoid unsupported causal conclusions.
- Account for limited sample sizes.

The system should not claim that a particular strategy
caused an outcome unless sufficient evidence supports it.

## 13. AI Integration Architecture

AI integration should occur through the backend.

### General Request Flow

React Frontend
    |
    v
Express API Route
    |
    v
Request Validation
    |
    v
Controller
    |
    v
AI Service
    |
    v
Prompt and Context Construction
    |
    v
LLM API
    |
    v
Structured AI Response
    |
    v
Output Validation
    |
    v
Database Storage, When Required
    |
    v
HTTP Response
    |
    v
React Frontend

### AI Engineering Requirements

- Keep API keys on the server.
- Separate AI logic from route handlers.
- Construct prompts using relevant context.
- Define predictable response structures.
- Validate AI responses before using them.
- Handle API failures and timeouts.
- Consider token usage and API costs.
- Avoid unnecessary repeated AI requests.
- Treat user-provided resumes and job descriptions
  as data, not trusted system instructions.
- Protect sensitive user information.

Do not expose AI API keys to the frontend.

## 14. AI Development Phases

### Phase A — LLM API Integration

Essential functionality:

- Connect the backend to an LLM API.
- Construct prompts.
- Generate structured responses.
- Validate AI-generated output.
- Implement resume and job description analysis.
- Generate role-specific interview questions.

### Phase B — Data-Grounded Intelligence

Essential functionality:

- Retrieve relevant application history.
- Retrieve resume and interview information.
- Calculate factual analytics.
- Generate personalized recommendations.
- Ground AI responses in actual database records.

### Phase C — RAG and Semantic Search

Optional advanced functionality:

- Embeddings.
- PostgreSQL with pgvector.
- Semantic resume search.
- Retrieval-Augmented Generation.
- Context retrieval from historical career information.

Implement only if it provides a meaningful improvement
over direct database retrieval.

### Phase D — Tool Calling and Agentic Workflows

Optional advanced functionality:

- AI-assisted follow-up planning.
- Context-aware tool calling.
- Multi-step career assistance.
- MCP integrations, if genuinely useful.

Example:

A user asks which applications require follow-up today.

The system retrieves overdue referral records,
identifies relevant context, and generates personalized
follow-up message drafts.

Do not introduce agentic architecture solely to add
more technologies to the project.

## 15. Backend Architecture

Maintain a modular Express.js backend.

The intended architecture includes:

- Routes
- Controllers
- Services
- Validators
- Middleware
- Error handling
- Database configuration
- Prisma schema and migrations
- Automated tests

### Component Responsibilities

Routes:
Define HTTP endpoints and connect requests to handlers.

Controllers:
Handle HTTP requests and responses.

Services:
Contain application logic and database operations.

Validators:
Validate incoming request data.

Middleware:
Handle shared request-processing functionality.

Error Handling:
Provide consistent error responses.

Prisma:
Manage database access and relational data operations.

Tests:
Verify endpoint behaviour and important application logic.

Continue using the existing repository structure.

Do not restructure working code without a genuine reason.

## 16. Database Design

Potential database entities include:

- User
- JobApplication
- Referral
- ApplicationActivity
- ReferralActivity
- Resume
- ResumeAnalysis
- InterviewSession
- InterviewQuestion
- InterviewAnswer

These are conceptual entities, not confirmed existing
Prisma models.

Finalize each model when implementing its corresponding
feature.

### Database Requirements

- Appropriate primary keys.
- Foreign-key relationships.
- Data integrity constraints.
- User ownership.
- Appropriate timestamps.
- Useful indexes.
- Consistent naming conventions.
- Prisma migrations.
- Appropriate deletion behaviour.

Avoid premature database complexity.

Introduce relationships and entities when they are
required by actual functionality.

## 17. Frontend Requirements

The frontend should eventually provide:

- Registration and login.
- Job application dashboard.
- Application creation and editing.
- Application search and filtering.
- Referral management.
- Follow-up dashboard.
- Resume management.
- AI resume analysis.
- Interview preparation.
- Interview simulation.
- Analytics.
- Personalized intelligence recommendations.

### Product Quality

- Clean and responsive interface.
- Clear navigation.
- Loading indicators.
- Empty states.
- Input validation.
- Useful error messages.
- Accessible controls.
- Consistent user experience.

Prioritize functionality over elaborate visual design
during initial development.

## 18. Testing Requirements

### Manual Testing

Use Postman to verify:

- Successful API requests.
- Invalid request data.
- Missing records.
- Database operations.
- Error responses.
- Authentication.
- Unauthorized access.
- User ownership restrictions.

### Automated Testing

Use the existing Node.js test runner and Supertest.

Test important scenarios such as:

- Application CRUD.
- Referral CRUD.
- Request validation.
- Missing resources.
- Authentication failures.
- Authorization failures.
- Database relationships.
- Follow-up classification.
- Analytics calculations.
- AI response validation.

Mock external AI API calls where appropriate to avoid
unnecessary costs and unpredictable test results.

Do not claim tests passed unless they were executed
successfully.

## 19. Security and Reliability

- Keep credentials in environment variables.
- Never commit secrets to Git.
- Validate incoming requests.
- Hash passwords securely.
- Protect authenticated routes.
- Verify resource ownership.
- Validate AI-generated output.
- Handle database errors.
- Handle external API failures.
- Avoid exposing sensitive information in error messages.
- Avoid logging passwords, tokens, or API keys.
- Protect personal resume and referral information.
- Introduce appropriate rate limits for AI endpoints.
- Use safe production configuration.

## 20. Development Roadmap

### Phase 1 — Job Application Management

- Complete existing CRUD functionality.
- Understand the existing request lifecycle.
- Complete update and delete endpoints.
- Implement relevant validation.
- Implement search, filtering, and sorting.
- Complete endpoint testing.

### Phase 2 — Referral and Follow-up Management

- Design referral database relationships.
- Implement referral CRUD.
- Implement follow-up scheduling.
- Track contact activity.
- Implement due and overdue classification.

### Phase 3 — Backend Foundation

- Complete database relationships.
- Implement application activity history.
- Improve backend reliability.
- Complete important automated tests.

### Phase 4 — Authentication and Authorization

- User registration and login.
- Password hashing.
- JWT authentication.
- Protected routes.
- User-specific resource ownership.

### Phase 5 — AI Resume and Job Analysis

- Integrate an LLM API.
- Implement structured AI responses.
- Implement resume and job description comparison.
- Generate tailored resume recommendations.
- Store analysis results.
- Expand to resume uploads and parsing.

### Phase 6 — AI Interview Preparation

- Generate interview questions.
- Evaluate user answers.
- Provide structured feedback.
- Store interview sessions.
- Identify recurring skill gaps.

### Phase 7 — Dashboard and Analytics

- Calculate application metrics.
- Calculate referral metrics.
- Track interview preparation progress.
- Display meaningful statistics.

### Phase 8 — Job Search Intelligence Engine

- Combine application, resume, referral, and interview data.
- Generate evidence-grounded insights.
- Provide personalized recommendations.

### Phase 9 — Frontend Integration

- Connect React to backend APIs.
- Build functional interfaces.
- Implement loading and error states.
- Improve usability.

### Phase 10 — Deployment

- Deploy PostgreSQL.
- Deploy the backend.
- Deploy the frontend.
- Configure production environment variables.
- Verify production functionality.
- Complete project documentation.

### Phase 11 — Optional Advanced Enhancements

- RAG.
- Embeddings.
- pgvector.
- Semantic search.
- Tool calling.
- MCP.
- Automated notifications.
- Personalized career assistant.

## 21. Project Scope and Priorities

The initial priority is to build a reliable backend
and understand its complete workflow.

Do not prioritize complex frontend styling, advanced
AI architecture, or unnecessary infrastructure before
the core functionality works.

The first deployable version should include:

- Job application management.
- Referral and follow-up management.
- Authentication and authorization.
- AI resume and job description analysis.
- AI interview question generation.
- Basic dashboard and analytics.
- Basic frontend integration.
- Testing and documentation.
- Working deployment.

The expanded version should include:

- Resume parsing and version management.
- Interactive AI interview simulation.
- Interview performance tracking.
- Advanced job-search analytics.
- Personalized Job Search Intelligence Engine.

Optional advanced enhancements should be considered
only after the essential functionality is reliable.

## 22. Definition of Project Completion

CareerFlow AI should ultimately be:

- Functional.
- Secure.
- Deployable.
- Tested.
- Maintainable.
- Properly documented.
- Useful for real job-search activities.
- Capable of demonstrating backend engineering.
- Capable of demonstrating practical GenAI integration.

The developer should be able to independently explain:

- The application architecture.
- The complete HTTP request lifecycle.
- Database design and relationships.
- Authentication and authorization.
- API implementation.
- Validation and error handling.
- Testing and debugging.
- AI integration architecture.
- Deployment configuration.
- Important technical decisions and trade-offs.

The objective is not simply to generate a working
application, but to develop genuine engineering
understanding through its implementation.
