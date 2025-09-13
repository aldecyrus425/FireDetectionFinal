import contacts from "./pages/contacts";

export const Subtitles = {
    user: `Fill out the form to register a new user. Ensure all personal information is accurate and roles are assigned correctly. Users will receive system notifications based on their role and assigned contact details.`,
    sensor: `Please complete the form below to add a new sensor to the system. Ensure that the sensor is already installed, powered on, and properly positioned in the intended monitoring area. Enter accurate details, including the sensor name, location, and detection thresholds, as these values are critical for proper system alerts and real-time tracking. For best practices, use descriptive names like 'Hallway Sensor' or 'Server Room Gas Sensor' to easily identify each device. Double-check all inputs before submitting to prevent configuration errors or false alarms.`,
    contact: `Please fill out the form below to add a new contact person who will receive alerts and notifications in case of sensor activations or emergencies. Make sure to provide the full name of the contact, a valid and active phone number for SMS alerts, and an email address for detailed notifications. Select the appropriate priority level to determine the order in which this contact should be notified. Priority levels help manage escalation in critical events, so it's important to assign them carefully (e.g., High for first responders, Medium for supervisors, Low for general staff). Double-check all information to ensure the contact can be reached quickly and reliably when needed.`,
}

export const viewSubtitles = {
  user: `Detailed information about the selected user. You can review their account details and assigned role.`,
  sensor: `This section displays detailed information about the selected sensor, including its location, type, and current configuration. Review the sensor’s status and attributes to ensure proper monitoring and functionality.`,
  contact: `This panel displays complete details of the selected emergency contact, including their name, phone number, email, and priority level. Use this information to verify contact credentials or prepare for quick response coordination.`,

}

export const updateSubtitles = {
  user: `Make changes to the user’s information. Ensure the updated details are accurate before saving to maintain proper access and records.`,
  sensor: `Modify the sensor’s information such as name, location, or threshold settings. Ensure the updated details reflect the actual hardware placement and monitoring purpose to maintain accurate and reliable readings across the system.`,
  contact: `Update the contact’s information such as full name, phone number, email, and assigned priority level. Keeping this information up to date ensures reliable communication in the event of system alerts or emergencies.`,
  message: `Modify the message content assigned to each priority level to ensure that recipients receive clear, accurate, and context-specific communication during emergency events. These updates help tailor the response instructions for different urgency levels.`,
}

export const PageSubtitles = {
  user: "Manage system users, view their info, and assign roles or permissions.",
  sensor: "View and manage all sensors with their status and locations.",
  reading: "Check real-time sensor readings for gas and smoke levels.",
  logs: "Review all fire alerts and sensor-triggered events in the system.",
  contact: "Manage emergency contacts and their priority levels for alerts.",
  message: "Set up and edit alert messages for each priority level.",
};