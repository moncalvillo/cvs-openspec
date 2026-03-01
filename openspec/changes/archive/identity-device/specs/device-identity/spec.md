## ADDED Requirements

### Requirement: Device ID generation

The system SHALL generate a unique device identifier when the application launches for the first time.

#### Scenario: First launch generates device ID

- **WHEN** the application launches and no device ID exists
- **THEN** the system generates a UUID v4 and stores it locally

#### Scenario: Subsequent launches use existing device ID

- **WHEN** the application launches and a device ID already exists
- **THEN** the system retrieves and uses the existing device ID

### Requirement: Device ID persistence

The system SHALL store the device ID securely on the device using platform-appropriate storage mechanisms.

#### Scenario: Device ID persists across app restarts

- **WHEN** the application is closed and reopened
- **THEN** the system retrieves the same device ID from storage

#### Scenario: Device ID uses secure storage on supported platforms

- **WHEN** the platform supports secure storage (iOS Keychain, Android Keystore)
- **THEN** the system stores the device ID using secure storage

#### Scenario: Device ID uses AsyncStorage as fallback

- **WHEN** secure storage is unavailable
- **THEN** the system stores the device ID using AsyncStorage

### Requirement: Backend device registration

The system SHALL register the device ID with the backend on first launch or when not yet registered.

#### Scenario: New device registration

- **WHEN** a device ID is generated and not registered with backend
- **THEN** the system sends POST /api/devices with the device ID and receives confirmation

#### Scenario: Already registered device

- **WHEN** the device ID is already registered with the backend
- **THEN** the system proceeds without re-registering

### Requirement: Device ID authentication

The system SHALL include the device ID in all authenticated API requests.

#### Scenario: API request includes device ID

- **WHEN** the application makes an authenticated API request
- **THEN** the device ID is included as an authentication header or token

#### Scenario: Backend validates device ID

- **WHEN** the backend receives an API request with a device ID
- **THEN** the system validates the device ID exists in the devices table

#### Scenario: Invalid device ID is rejected

- **WHEN** an API request contains an invalid or unregistered device ID
- **THEN** the backend returns a 401 Unauthorized error
