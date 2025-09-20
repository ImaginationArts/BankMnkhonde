# Getting Started with Banki Nkhonde Manager

Welcome to the Banki Nkhonde Manager mobile application! This guide will help you set up and start using the app for managing your village savings group.

## Quick Setup Guide

### 1. Installation

```bash
# Install dependencies
npm install

# Start the development server
expo start
```

### 2. First Launch

1. **Splash Screen**: The app will show a professional splash screen with the Banki Nkhonde Manager branding
2. **Authentication**: Use the default passcode `1234` to access the app
3. **Biometric Setup**: Enable biometric authentication in Settings for easier access

### 3. Initial Configuration

#### Group Settings
1. Go to **Settings** → **Group Information**
2. Configure your group details:
   - Group name
   - Meeting day and time
   - Share price (default: MK100)
   - Social fund contribution (default: MK100)
   - Interest rate (default: 10%)
   - Fines for lateness/absence

#### Add Members
1. Navigate to **Members** screen
2. Tap the **+** button to add members
3. Fill in member details:
   - Full name
   - Gender
   - Contact information
   - Role (Chairperson, Treasurer, Secretary, Member)

### 4. Core Workflows

#### Managing Savings
- Members contribute shares during meetings
- Track individual member savings
- Monitor group total savings on Dashboard

#### Issuing Loans
1. Go to **Loans** screen
2. Tap **+** to issue a new loan
3. Select member and enter loan details:
   - Amount
   - Interest rate
   - Due date
   - Collateral (optional)
4. Track repayments and outstanding balances

#### Recording Repayments
1. Find the loan in **Loans** screen
2. Tap **"Record Repayment"**
3. Enter amount and notes
4. Save to update loan balance

#### Social Fund Management
1. Navigate to **Social Fund** screen
2. Record contributions (e.g., MK100 per meeting)
3. Track withdrawals for emergencies
4. Monitor fund balance

#### Meeting Management
1. Go to **Meetings** screen
2. Schedule meetings with agenda items
3. Track attendance
4. Apply fines for lateness/absence

#### Generating Reports
1. Navigate to **Reports** screen
2. Choose report type:
   - **Summary**: Group financial overview
   - **Loans**: Loan performance analysis
   - **Share-Out**: End-of-cycle payout calculation
3. Export reports for record keeping

### 5. Dashboard Overview

The Dashboard provides a comprehensive view of your group's financial health:

- **Total Savings**: Sum of all member contributions
- **Active Loans**: Currently outstanding loans
- **Social Fund**: Emergency fund balance
- **Active Members**: Number of group members
- **Charts**: Visual representation of savings growth and loan distribution

### 6. Security Features

- **Passcode Protection**: Default passcode is `1234`
- **Biometric Authentication**: Fingerprint/Face ID support
- **Data Backup**: Automatic local storage with Firebase sync
- **Role-based Access**: Admin controls for sensitive operations

### 7. Best Practices

#### Data Management
- Regularly backup your data
- Export reports monthly
- Keep member information updated
- Record all transactions promptly

#### Group Operations
- Schedule regular meetings
- Track attendance consistently
- Apply fines fairly
- Maintain transparent records

#### Financial Management
- Set realistic interest rates
- Monitor loan performance
- Maintain adequate social fund
- Plan for share-out periods

### 8. Troubleshooting

#### Common Issues

**App won't start**
- Check if all dependencies are installed
- Restart the development server

**Data not saving**
- Check internet connection for Firebase sync
- Verify local storage permissions

**Authentication problems**
- Reset passcode in Settings
- Re-enable biometric authentication

**Charts not displaying**
- Ensure react-native-svg is properly installed
- Check chart data format

### 9. Support

For technical support or questions:
- Check the README.md file
- Review the code documentation
- Contact your group administrator

### 10. Features Overview

✅ **Completed Features**
- Splash screen with animation
- Authentication system
- Member management
- Loan tracking
- Dashboard with charts
- Reports generation
- Settings configuration
- Social fund management
- Meeting scheduling
- Data persistence

🔄 **Future Enhancements**
- PDF report export
- Advanced analytics
- Multi-language support
- Offline sync improvements
- Notification system
- Advanced security features

---

**Ready to start managing your Banki Nkhonde group professionally!** 🇲🇼

For detailed technical information, refer to the main README.md file.
