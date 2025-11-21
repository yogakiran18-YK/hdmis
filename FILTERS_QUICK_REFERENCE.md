# Quick Reference: State & District Filters

## 📍 Where to Find Filters

### Reports Tab
- **Geographic Filter Card** at the top
- Two dropdown selectors: State and District
- Both default to "All" for full dataset view

### Analytics Tab
- **Trends** - Monthly performance trends
- **Schemes** - Scheme-wise beneficiary distribution
- **States** ⭐ - State-level performance with charts and summary table
- **Districts** - District distribution across all data
- **Geographic** ⭐ - Detailed state-district breakdown with comprehensive table

---

## 🎮 How to Use Filters

### Step 1: Select State (Optional)
```
State Dropdown:
├─ All States (default - shows everything)
├─ State A
├─ State B
├─ State C
├─ State D
└─ State E
```

### Step 2: Select District (Intelligent)
```
If "All States" is selected:
├─ All Districts (default)
├─ District B
├─ District C
├─ District D
├─ District E
└─ District F

If "State A" is selected:
├─ All Districts (default)
├─ District B (only from State A)
├─ District C (only from State A)
└─ District E (only from State A)
```

### Step 3: View Results
- Data table updates immediately
- Summary statistics refresh
- Charts update (if visible)
- Heading shows your filter selection

---

## 📋 Sample Filter Scenarios

### View All Data Nationally
```
State: All States
District: All Districts
↓
Shows: 23 facilities, 5 states, X districts
Table: All entries from all regions
```

### View State A Only
```
State: State A
District: All Districts
↓
Shows: Facilities in State A, entries from all districts in State A
Table: Filtered to State A entries only
```

### View Specific District
```
State: State A
District: District B
↓
Shows: Only entries from District B in State A
Table: Specific entries for that district
```

### Compare States
```
State: All States
District: All Districts
→ Go to Analytics Tab → States Tab
↓
Shows: State comparison charts and summary table
```

---

## 📊 Data Table Columns

When filters are applied, the Reports table displays:

| Column | Shows | Format |
|--------|-------|--------|
| **Date** | Submission date | DD/MM/YYYY |
| **State** | State name | Text |
| **District** | District name | Text |
| **Facility** | Health facility name | Text |
| **Scheme** | Health scheme name | Text |
| **Beneficiaries** | People reached | Formatted number (1,234) |
| **Budget (₹)** | Amount spent | Formatted currency (₹1,234,567) |
| **Month** | Reporting month | Month Year |

---

## 🎯 Analytics Tabs Overview

### Tab 1: Trends
- **What it shows**: Monthly performance over time
- **Best for**: Identifying seasonal patterns
- **Update**: Automatic when data changes

### Tab 2: Schemes
- **What it shows**: Which schemes reach most beneficiaries
- **Best for**: Allocating resources to successful schemes
- **Top N**: Shows top 8 schemes

### Tab 3: States ⭐ NEW
- **What it shows**: State-level comparison
- **Charts**: Beneficiaries by State + Budget by State
- **Table**: State summary with entry count
- **Best for**: National overview and state comparison

### Tab 4: Districts
- **What it shows**: District-level breakdown
- **Chart**: Dual-axis (Beneficiaries + Budget)
- **Best for**: Identifying underserved districts

### Tab 5: Geographic ⭐ NEW
- **What it shows**: Detailed state-district combinations
- **Chart**: Top 15 combinations
- **Table**: All combinations with scrolling
- **Best for**: Deep dive into geographic distribution

---

## 🔄 Smart Behavior

### Cascading Updates
```
User selects State A
↓
District dropdown automatically filters
↓
Shows only: All Districts, District B, District C, ...
(only districts in State A)
```

### Automatic Refresh
- Table refreshes: Instant
- Summary stats: Instant
- Charts: Instant (when conditions met)
- No page reload needed

### Data Consistency
- Filters work together logically
- No conflicting selections possible
- Always shows relevant data

---

## 💡 Pro Tips

1. **Start with All States** to see national overview
2. **Use States tab** to identify high-performing states
3. **Switch to specific state** to drill down
4. **Use Geographic tab** for district-wise comparison within state
5. **Check Districts tab** to find underserved areas
6. **Use Schemes tab** to see which programs are most effective

---

## ⚠️ Common Issues & Solutions

### Issue: District dropdown empty
**Solution**: Make sure a state with data is selected

### Issue: No data entries showing
**Solution**: 
- Check if data was submitted for selected region
- Try "All States" and "All Districts"
- Check data submission in Data Entry tab

### Issue: Charts not visible
**Solution**: Ensure "All Districts" is selected (charts hide for single district)

### Issue: State name showing as "Unknown"
**Solution**: Check that facilities have proper state assignments in database

---

## 📱 Mobile Tips

1. Stack the filters vertically for easier touch selection
2. Scroll table horizontally to see all columns
3. Use landscape mode for better chart viewing
4. Tap on chart sections to see detailed tooltips

---

## 🔐 Permission Notes

These features are available to:
- ✅ Super Admin - Full access to all filters and data
- ✅ Admin - Can view filtered data for their region
- ❌ Data Entry User - Limited visibility
- ❌ Viewer - Read-only access

---

## 🔄 Recent Updates (Nov 18, 2024)

✅ Added State filter dropdown
✅ Added District filter with cascading updates
✅ Added States tab with dual charts and summary table
✅ Added Geographic tab with detailed state-district table
✅ Updated data table to show State column
✅ Added state information to backend API response
✅ Implemented smart filter combinations
✅ Added dynamic table heading based on filters
✅ Added scrollable tables with sticky headers
✅ Added number formatting with commas and units

---

## 📞 Support

For issues or feature requests, contact the development team.

Last Updated: November 18, 2024
