# Banki Nkhonde Manager

A comprehensive mobile application for managing village savings groups (Banki Nkhonde) in Malawi. This app helps groups manage their finances professionally with features for member management, loan tracking, savings monitoring, and financial reporting.

## Features

### 🔹 Core Features

1. **Splash Screen**
   - Professional app branding
   - Smooth fade-in animation
   - Loading progress indicator

2. **Group Dashboard**
   - Overview of total savings, loans, repayments, and social fund balance
   - Interactive charts showing:
     - Savings growth over time
     - Loan distribution vs. repayment
     - Fund distribution breakdown
   - Quick action buttons for common tasks

3. **Member Management**
   - Add new members with complete profiles
   - Track member information: Name, Gender, Contact, Role
   - Monitor individual member statistics:
     - Shares purchased
     - Loans taken & outstanding balance
     - Fines/penalties
     - Social fund contributions

4. **Savings & Shares**
   - Record member contributions per meeting
   - Track number of shares per member
   - Automatic calculation of group savings
   - Share price management

5. **Loan Management**
   - Issue loans to members with detailed terms
   - Capture loan details: Amount, Interest Rate, Due Date, Collateral
   - Track repayments and outstanding balances
   - Automatic overdue loan detection and alerts
   - Loan status tracking (Active, Completed, Overdue)

6. **Social Fund**
   - Track emergency contributions (e.g., K100 per meeting)
   - Allow withdrawals for emergencies with notes
   - Maintain social fund balance

7. **Meetings & Attendance**
   - Schedule and log meetings
   - Mark member attendance
   - Apply penalties/fines for lateness or absence
   - Meeting notes and agenda tracking

8. **Reports & Share-Out**
   - Auto-generate comprehensive reports:
     - Member savings summary
     - Loan performance report
     - Group financial summary
   - End-of-cycle share-out calculator:
     - Divide total fund based on shares owned
     - Display member's final payout
     - Export reports for record keeping

9. **Security & Backup**
   - Local login with passcode
   - Biometric authentication support
   - Data sync/backup with Firebase Firestore
   - Admin-only access for sensitive actions

## Tech Stack

- **Framework**: Expo React Native
- **UI**: Tailwind CSS with NativeWind
- **Storage**: AsyncStorage (local) + Firebase Firestore (cloud sync)
- **Authentication**: Firebase Auth + Local Authentication
- **Charts**: React Native Chart Kit
- **Notifications**: Expo Notifications API
- **State Management**: React Context API

## Installation

1. **Prerequisites**
   ```bash
   npm install -g expo-cli
   npm install -g @expo/cli
   ```

2. **Clone and Install**
   ```bash
   git clone <repository-url>
   cd banki-nkhonde-manager
   npm install
   ```

3. **Firebase Setup**
   - Create a Firebase project
   - Enable Firestore Database
   - Enable Authentication
   - Update `src/services/FirebaseService.ts` with your Firebase config

4. **Run the App**
   ```bash
   expo start
   ```

## Project Structure

```
src/
├── components/          # Reusable UI components
├── context/            # React Context providers
│   ├── AuthContext.tsx
│   └── DataContext.tsx
├── screens/            # Main app screens
│   ├── SplashScreen.tsx
│   ├── DashboardScreen.tsx
│   ├── MembersScreen.tsx
│   ├── LoansScreen.tsx
│   ├── ReportsScreen.tsx
│   └── SettingsScreen.tsx
├── services/           # External services
│   └── FirebaseService.ts
├── types/              # TypeScript type definitions
│   └── index.ts
└── utils/              # Helper functions
    └── helpers.ts
```

## Configuration

### Firebase Configuration

Update the Firebase configuration in `src/services/FirebaseService.ts`:

```typescript
const firebaseConfig = {
  apiKey: "your-api-key",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "your-app-id"
};
```

### App Configuration

Modify `app.json` for your specific app details:

```json
{
  "expo": {
    "name": "Banki Nkhonde Manager",
    "slug": "banki-nkhonde-manager",
    "bundleIdentifier": "com.yourcompany.bankinkhonde"
  }
}
```

## Usage

### Getting Started

1. **First Launch**: The app will show a splash screen with the Banki Nkhonde Manager branding
2. **Authentication**: Use the default passcode `1234` or enable biometric authentication
3. **Group Setup**: Configure your group settings in the Settings screen
4. **Add Members**: Start by adding group members through the Members screen
5. **Issue Loans**: Begin issuing loans to members as needed
6. **Track Progress**: Monitor group progress through the Dashboard and Reports

### Key Workflows

#### Adding a New Member
1. Navigate to Members screen
2. Tap the "+" button
3. Fill in member details (Name, Gender, Contact, Role)
4. Save to add to the group

#### Issuing a Loan
1. Go to Loans screen
2. Tap the "+" button
3. Select member and enter loan details
4. Set interest rate and due date
5. Add collateral if applicable
6. Issue the loan

#### Recording Repayments
1. Find the loan in the Loans screen
2. Tap "Record Repayment"
3. Enter repayment amount and notes
4. Save to update loan balance

#### Generating Reports
1. Navigate to Reports screen
2. Choose report type (Summary, Loans, Share-Out)
3. Review the generated report
4. Export if needed for record keeping

## Features in Detail

### Dashboard Analytics
- Real-time financial overview
- Visual charts for data analysis
- Quick access to common actions
- Recent activity tracking

### Member Profiles
- Complete member information
- Financial history tracking
- Role-based access control
- Contact information management

### Loan Management
- Comprehensive loan tracking
- Automated interest calculations
- Repayment scheduling
- Overdue loan alerts

### Financial Reporting
- Multiple report formats
- Share-out calculations
- Export capabilities
- Historical data analysis

## Security Features

- **Local Authentication**: Passcode protection
- **Biometric Support**: Fingerprint/Face ID authentication
- **Data Encryption**: Secure local storage
- **Cloud Backup**: Firebase integration for data sync
- **Access Control**: Role-based permissions

## Localization

The app supports multiple languages:
- English (default)
- Chichewa (Malawi's national language)

Language settings can be configured in the Settings screen.

## Offline Support

- **Offline-First Design**: App works without internet connection
- **Data Sync**: Automatic sync when connection is restored
- **Local Storage**: All data stored locally for offline access
- **Conflict Resolution**: Smart sync to handle data conflicts

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Email: support@bankinkhonde.com
- Documentation: [Link to documentation]
- Issues: [GitHub Issues]

## Acknowledgments

- Built for the Banki Nkhonde community in Malawi
- Designed with local financial practices in mind
- Supports traditional village savings group structures
- Promotes financial inclusion and literacy

---

**Banki Nkhonde Manager** - Empowering Village Savings Groups in Malawi 🇲🇼
