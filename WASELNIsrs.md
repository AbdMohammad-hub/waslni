Software Requirements Specification (SRS v2)
Waselni – University Transportation Application



1. Introduction

1.1 Purpose
The purpose of this document is to describe the software requirements for Waselni, a mobile application designed to connect university students and employees with verified taxi drivers.
 The system aims to enhance transportation efficiency between homes and university campuses by providing real-time ride availability, safety verification, and digital payment options.
The SRS provides:
●Requirements
●System behavior
●External interface specifications
●UML diagrams
●Architecture
●Data model definitions

1.2 Scope
Waselni is a cross-platform mobile application (iOS + Android) built using Flutter or React Native, connected to a centralized backend built with Spring Boot and PostgreSQL/MongoDB.
Main features:
●OTP authentication
●Verified driver system
●Trip creation (drivers)
●Trip search & booking (passengers)
●Real-time tracking
●Digital payments
●Push notifications
●Rating & feedback
●Admin dashboards

External integrations:
●Google Maps API
●Firebase Cloud Messaging (FCM)
●OTP SMS service
●Payment Gateway

1.3 Overview
This document includes:
●Product description
●Agile user stories
●Functional requirements
●Non-functional requirements
●UML system models
●Architecture description
●Data dictionary
●Constraints and assumptions


2. Overall Description
2.1 Product Perspective
Waselni is a new system built using a layered client–server architecture, integrating mobile clients (Passenger app, Driver app), backend server, external APIs, and admin tools.
Technology Stack:
●Mobile: Flutter or React Native
●Backend: Java Spring Boot REST API
●Database: PostgreSQL/MongoDB
●Services: Maps, OTP, Payment, FCM

2.2 Product Functions
Core features include:
●User registration & login (OTP)
●Driver onboarding + verification
●Trip creation / editing / cancellation
●Trip search & booking
●Real-time driver tracking
●Cash & Visa/e-wallet payments
●Notifications
●Rating & feedback
●Admin-level management (companies, drivers, reports)

2.3 User Classes and Characteristics

User	Description	Responsibilities
Passenger	University student/staff	Search, book, pay, track, rate
Driver	Verified taxi driver	Create trips, manage bookings, start/complete trips
Company Admin	Taxi company representative	Approve drivers, manage company data, view analytics
System Admin	Platform owner	Full system control, global monitoring

2.4 Constraints
●Palestinian transportation laws
●HTTPS required
●OTP integration required
●Payment gateway must be PCI-DSS compliant
●Limited driver location access for privacy

3. System Features (Functional Requirements)

3.1 User Account Management 
Actors: Passenger (Mobile App), Driver (Mobile App), Company Admin (Web), System Admin (Web)
Functional Requirements
FR-1.1 Passengers shall register using phone number + OTP on the mobile app.
FR-1.2 Drivers shall NOT self-register.
 Driver accounts shall only be created by the Company Admin via the web portal.
FR-1.3 When a Company Admin creates a driver:
●The system shall require full driver details (name, phone, license number, car details, company ID).

●The system shall auto-generate a temporary password OR OTP.

●The system shall send login details to the driver via SMS or app notification.

FR-1.4 Drivers shall log in using:
●Phone number

●OTP or temporary password (on first login)

FR-1.5 Drivers shall be forced to create a new password on first login.
FR-1.6 Company Admins shall have access to a secure web dashboard to manage drivers, trips, reports, and complaints.
FR-1.7 System Admins shall have full access to the management web portal to oversee companies, drivers, and system-wide settings.



3.2 Trip Management (Driver)
 FR-2.1 Drivers shall create trips with pickup, destination, time, fare, seats.
 FR-2.2 Drivers shall edit or cancel trips before the start.
 FR-2.3 Trip cancellation shall notify all booked passengers.
 FR-2.4 Drivers shall start and complete trips.
 FR-2.5 Starting the trip shall activate live tracking.

3.3 Trip Search & Booking (Passenger)
 FR-3.1 Passengers shall search trips using filters.
 FR-3.2 The system shall update seat availability in real time.
 FR-3.3 Passengers shall cancel bookings before the trip starts.

3.4 Real-Time Tracking
 FR-4.1 Driver app shall send GPS updates every 3–5 seconds.
 FR-4.2 Passenger app shall show live driver location and ETA.
 FR-4.3 Tracking shall stop automatically when trip ends.

3.5 Notification System
 FR-5.1 Notifications shall be sent through FCM.
 FR-5.2 Passengers and drivers shall receive booking, cancellation, trip updates, and payment alerts.

3.6 Payment System
 FR-6.1 The system shall support Cash and Visa/e-wallet.
 FR-6.2 Successful online payments shall update booking status to “Paid.”
 FR-6.3 Failed payments shall notify the user.


3.7 Ratings & Feedback
 FR-7.1 Passengers shall rate drivers after each trip.
 FR-7.2 Company Admin shall view only their company’s ratings.

3.8 Company Admin Functions
 FR-8.1 Approve/reject driver applications.
 FR-8.2 View company drivers, trips, complaints, and reports.

3.9 System Admin Functions
 FR-9.1 Manage all companies and users.
 FR-9.2 Override Company Admin decisions.
 FR-9.3 Monitor global system statistics.


4. Non-Functional Requirements
●Performance : System response time for booking and search should be under 3 seconds
●Security : Enforce authentication, encrypted passwords, HTTPS communication, and verified drivers.
●Usability : Interface shall support Arabic language and be intuitive for non-technical users
●Maintainability : Backend built using modular MVC structure for easier maintenance
● legal / regulatory : System must comply with local transport laws and personal data protection guidelines






5. System Models (UML)

5.1 Context Diagram
The context diagram in Figure X shows the Waselni backend system as a black box interacting with four client applications (Passenger app, Driver app, Company Admin web portal, System Admin web portal) and four external services (OTP/SMS, Payment Gateway, Maps API, FCM).




















5.2 Use-Case Diagram





ssssssss




















































































5.3 Class Diagram

















5.4 Activity Diagram – Passenger Booking














































5.5 Sequence Diagram

5.5.1 Sequence Diagram – Passenger Booking





















5.5.2 Sequence Diagram – Driver Trip Handling Flow







5.5 State Machine Diagram
The state machine diagram describes the lifecycle of a trip in Waselni, from creation (Scheduled) to execution (Active) and final states (Completed or Cancelled).














6. System Architecture

6.1 Architecture Overview 
Waselni uses a Layered Client–Server Architecture composed of:
●Mobile Applications

○Passenger App (Flutter/React Native)
○Driver App (Flutter/React Native)

●Web Portals

○Company Admin Dashboard
○System Admin Dashboard

●Backend Services

○Spring Boot REST API
○Microservice-ready layered structure (Controller → Service → Repository)

●Database Layer

○PostgreSQL (relational) or MongoDB (document-based)

●External Integrations

○OTP/SMS Provider
○Google Maps API
○Firebase Cloud Messaging (FCM)
○Payment Gateway






6.2 High-Level Architecture Diagram 

 




6.3 Backend Layer Description

Controller Layer
●Receives REST requests
●Validation and request mapping
●Forwards logic to Service Layer

Service Layer
●Core business logic
●Trip handling, booking logic, payments, rating system
●Integrates with external APIs

Repository Layer
●Database operations
●CRUD on trips, users, bookings, payments

6.4 External Services Integration

●OTP Provider – sends login verification codes

●Maps API – trip routes, coordinates, distance, ETA

●FCM – push notifications for bookings, updates

●Payment Gateway – online Visa/e-wallet transactions

6.5 Deployment Model

●Backend deployed on cloud server (e.g., AWS, GCP, Azure)
●HTTPS required
●Load balancer for horizontal scaling
●Separate environments: Dev → Staging → Production



7. Database Schema


7.1 MongoDB Data Model Diagram




7.2 MongoDB Schema ( Collections )
7.1.1 users Collection

Description:
 Stores all user accounts in the system including passengers, drivers, company admins, and system admins.
Document Structure:

Field	Type	Description
_id	ObjectId	Unique identifier for the user
role	String	Allowed values: passenger, driver, company_admin, system_admin
Name 	String	Full user name
Phone 	String	Unique phone number
passwordHash	String	Encrypted password
createdAt	Date	Timestamp of account creation


7.1.2 companies Collection

Description:
Represents transportation companies and their administrative details..
Document Structure:

Field	Type	Description
_id	ObjectId	Company ID
Name 	String	Company name
address	String	Location
adminUserId	ObjectId	Reference to users._id of company admin
createdAt	Date	Creation Date

7.1.3 drivers Collection

Description:
 Stores all user accounts in the system including passengers, drivers, company admins, and system admins.
Document Structure:

Field	Type	Description
_id	ObjectId	Driver ID
userId	ObjectId	ref → users._id
companyId	ObjectId	ref → companies._id
licenseNumber	String	Driver license
car	Object	Embedded car info (model, color, plate)
verificationStatus	String	pending, approved, rejected
createdAt	Date	Creation time

7.1.4 trips Collection
Document Structure:

Field	Type	Description
_id	ObjectId	Trip ID
driverId	ObjectId	ref → drivers._id
pickup	Object	lat/lng + text
destination	Object	lat/lng + text
pickupTime	Date	Scheduled start
fare	Number	Price
totalSeats	Number	Max seats
availableSeats	Number	Remaining
status	String	scheduled, active, completed, cancelled
createdAt	Date	Timestamp of account creation

7.1.5 Booking Collection
Field	Type	Description
_id	ObjectId	Booking ID
tripId	ObjectId	ref → trips._id
passengerId	ObjectId	ref → users._id

status	String	pending, confirmed, cancelled, paid
paymentId	ObjectId	ref → payments._id
createdAt	Date	

7.1.6 Payment Collection
Document Structure:

Field	Type	Description
_id	ObjectId	Unique identifier for the payment entry
bookingId	ObjectId	Reference to the related booking
amount	Number	Total fare paid for the trip
method	String	Payment type (cash, visa, wallet)
status	String	Payment result (success, failed)
timestamp	Date	Time when payment was processed

7.1.7 Ratings Collection
Description:
The ratings collection stores passenger feedback about drivers after completing trips. It helps evaluate service quality and track driver performance over time.


Field	Type	Description
_id	ObjectId	Unique rating identifier
passengerId	ObjectId	Reference to the user who submitted the rating
driverId	ObjectId	Total fare paid for the trip
tripId	ObjectId	Reference to the associated trip
score	Number	Rating score (1–5 stars)
comment	String	Optional text feedback
createdAt	Date	Submission timestamp

7.1.6 Payment Collection
Description:
The notifications collection stores all system-generated messages sent to users, including booking updates, trip reminders, cancellations, payment results, and administrative alerts.

Field	Type	Description
_id	ObjectId	Unique notification identifier
userId	ObjectId	Reference to the recipient user
title	String	Notification title or subject line
body	String	Detailed notification message
type	String	Category (booking, cancellation, payment, system)
read	Boolean	Indicates whether the user viewed the notification
createdAt	Date	





