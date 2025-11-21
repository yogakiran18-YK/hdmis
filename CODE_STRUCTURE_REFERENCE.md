# Code Structure & File Locations

## 📁 Files Modified

### 1. Frontend - DataDashboard Component
**File**: `src/components/DataDashboard.tsx` (347 lines)

**Key Sections**:
```
Lines 1-30:      Imports and interfaces
Lines 33-46:     State management (selectedState, selectedDistrict, states, districts)
Lines 48-66:     fetchAllData() - Extracts states and districts from API response
Lines 68-73:     filteredData - Smart filter logic combining state and district
Lines 75-96:     getDistrictSummaries() - Updates based on state selection
Lines 130-163:   Geographic Filter Card UI (2 dropdowns)
Lines 165-207:   Summary Statistics (4 KPI cards)
Lines 209-273:   Charts (bars and pie) - conditional display
Lines 275-345:   Data Table with 8 columns including state
```

**Filter Implementation**:
```typescript
// Line 33: State state variable
const [selectedState, setSelectedState] = useState<string>("all");

// Line 35: States array extracted from data
const [states, setStates] = useState<string[]>([]);

// Lines 140-154: State filter dropdown
<Select value={selectedState} onValueChange={setSelectedState}>
  <SelectItem value="all">All States</SelectItem>
  {states.map(state => (
    <SelectItem key={state} value={state}>{state}</SelectItem>
  ))}
</Select>

// Lines 157-169: District filter dropdown (cascading)
{(selectedState === "all" 
  ? districts 
  : [...new Set(allData.filter(d => d.stateName === selectedState)
                         .map(d => d.districtName))]
).map(district => (
  <SelectItem key={district} value={district}>{district}</SelectItem>
))}
```

**Filter Logic**:
```typescript
// Lines 68-73: Smart filtering
const filteredData = allData.filter(d => {
  const matchState = selectedState === "all" || d.stateName === selectedState;
  const matchDistrict = selectedDistrict === "all" || d.districtName === selectedDistrict;
  return matchState && matchDistrict;
});
```

**Data Table Columns** (Lines 289-305):
```typescript
<TableRow>
  <TableHead>Date</TableHead>
  <TableHead>State</TableHead>          {/* NEW */}
  <TableHead>District</TableHead>
  <TableHead>Facility</TableHead>
  <TableHead>Scheme</TableHead>
  <TableHead className="text-right">Beneficiaries</TableHead>
  <TableHead className="text-right">Budget (₹)</TableHead>
  <TableHead>Month</TableHead>
</TableRow>
```

**Table Content** (Lines 315-318):
```typescript
<TableCell>{entry.stateName || 'N/A'}</TableCell>    {/* NEW */}
<TableCell>{entry.districtName || 'N/A'}</TableCell>
```

---

### 2. Frontend - AnalyticsDashboard Component
**File**: `src/components/AnalyticsDashboard.tsx` (413 lines)

**Key Sections**:
```
Lines 1-20:      Imports and DataEntry interface (added stateName)
Lines 23:        COLORS array for charts
Lines 26-73:     Component state and data fetching
Lines 75-94:     Monthly trend data aggregation
Lines 96-108:    Scheme-wise data aggregation
Lines 110-120:   District-wise data aggregation
Lines 122-139:   State-wise data aggregation (NEW)
Lines 141-155:   Geographic data aggregation (NEW)
Lines 203-212:   Tabs structure with 5 tabs (updated from 3)
Lines 214-266:   Trends tab content
Lines 268-290:   Schemes tab content
Lines 292-338:   States tab content (NEW)
Lines 340-377:   Districts tab content
Lines 379-413:   Geographic tab content (NEW)
```

**State Data Aggregation** (Lines 122-139):
```typescript
const stateData = Array.from(
  allData.reduce((acc, item) => {
    const key = item.stateName || item.facilityName?.split(' ')[0] || 'Unknown';
    const existing = acc.get(key) || { name: key, beneficiaries: 0, budget: 0, entries: 0, districts: new Set() };
    existing.beneficiaries += item.beneficiariesCovered || 0;
    existing.budget += item.budgetUtilized || 0;
    existing.entries += 1;
    if (item.districtName) existing.districts.add(item.districtName);
    acc.set(key, existing);
    return acc;
  }, new Map())
).map(([, value]) => ({ name: value.name, beneficiaries: value.beneficiaries, budget: value.budget, entries: value.entries, districts: value.districts.size }));
```

**Geographic Data Aggregation** (Lines 141-155):
```typescript
const geographicData = Array.from(
  allData.reduce((acc, item) => {
    const stateName = item.stateName || 'Unknown State';
    const districtName = item.districtName || 'Unknown District';
    const key = `${stateName} - ${districtName}`;
    const existing = acc.get(key) || { name: key, state: stateName, district: districtName, beneficiaries: 0, budget: 0, entries: 0 };
    existing.beneficiaries += item.beneficiariesCovered || 0;
    existing.budget += item.budgetUtilized || 0;
    existing.entries += 1;
    acc.set(key, existing);
    return acc;
  }, new Map())
).map(([, value]) => value);
```

**States Tab Structure** (Lines 292-338):
```typescript
<TabsContent value="states" className="space-y-4">
  <Card>
    <CardHeader>
      <CardTitle>State-wise Performance</CardTitle>
      <CardDescription>Overview of all states with beneficiaries and budget allocation</CardDescription>
    </CardHeader>
    <CardContent className="space-y-6">
      {/* Beneficiaries by State Chart */}
      {/* Budget by State Chart */}
      {/* State Summary Table */}
    </CardContent>
  </Card>
</TabsContent>
```

**Geographic Tab Structure** (Lines 379-413):
```typescript
<TabsContent value="geographic" className="space-y-4">
  <Card>
    <CardHeader>
      <CardTitle>Geographic Breakdown (State-District)</CardTitle>
      <CardDescription>Detailed view of data by state and district combination</CardDescription>
    </CardHeader>
    <CardContent className="space-y-6">
      {/* Geographic distribution chart (top 15) */}
      {/* Complete Geographic Summary Table (scrollable) */}
    </CardContent>
  </Card>
</TabsContent>
```

---

### 3. Backend - Express Server
**File**: `server.js` (494 lines)

**Data Enrichment Section** (Lines 395-427):
```javascript
const enrichedEntries = await Promise.all(entries.map(async (e) => {
  let facilityName = 'Unknown';
  let districtName = 'Unknown';
  let stateName = 'Unknown';                           // NEW
  let schemeName = 'Unknown';
  
  try {
    if (e.facilityId) {
      const facility = await db.collection('health_facilities').findOne({ _id: new ObjectId(e.facilityId) });
      if (facility) {
        facilityName = facility.name;
        districtName = facility.districtName || 'Unknown';
        stateName = facility.stateName || 'Unknown';  // NEW
      }
    }
    if (e.schemeId) {
      const scheme = await db.collection('health_schemes').findOne({ _id: new ObjectId(e.schemeId) });
      if (scheme) {
        schemeName = scheme.schemeName;
      }
    }
  } catch (err) {
    // Continue even if enrichment fails
  }
  
  return {
    ...e,
    id: e._id.toString(),
    facilityName,
    districtName,
    stateName,          // NEW - Added to response
    schemeName,
  };
}));
```

**API Response** (Line 428):
```javascript
res.json(enrichedEntries);  // Now includes stateName
```

---

### 4. MongoDB Client
**File**: `src/integrations/mongodb/client.ts` (120 lines)

**getDataEntries() Method** (Lines 100-104):
```typescript
async getDataEntries() {
  const res = await this.request('GET', '/api/data-entries');
  // normalize id field to _id for compatibility with existing components
  return Array.isArray(res) ? res.map((r: any) => ({ ...r, _id: r._id || r.id })) : res;
}
```

**Note**: Client automatically handles stateName in response from backend

---

## 📊 Data Flow Diagram

```
User Opens Reports Tab
    ↓
fetchAllData() called via useEffect
    ↓
mongodb.getDataEntries() → API call
    ↓
server.js enriches data with:
  - facilityName
  - districtName
  - stateName (NEW)     ← Extracted from facility.stateName
  - schemeName
    ↓
Data returned to frontend
    ↓
Extract unique states: [...new Set(data.map(d => d.stateName))]
Extract unique districts: [...new Set(data.map(d => d.districtName))]
    ↓
Populate dropdowns:
  - State dropdown with all unique states
  - District dropdown with all unique districts
    ↓
User interacts with dropdowns
    ↓
Filter logic applied:
  filteredData = allData.filter(d => {
    matchState = selectedState === "all" || d.stateName === selectedState
    matchDistrict = selectedDistrict === "all" || d.districtName === selectedDistrict
    return matchState && matchDistrict
  })
    ↓
Component updates:
  - Table renders filtered data with state column
  - Summary stats recalculate
  - Charts update (if "All Districts" selected)
  - Heading updates dynamically
```

---

## 🔄 State Management

### DataDashboard Component State
```typescript
// Filter state
const [selectedState, setSelectedState] = useState<string>("all");
const [selectedDistrict, setSelectedDistrict] = useState<string>("all");

// Available options
const [states, setStates] = useState<string[]>([]);
const [districts, setDistricts] = useState<string[]>([]);

// Raw data
const [allData, setAllData] = useState<DataEntry[]>([]);
const [loading, setLoading] = useState(true);
```

### AnalyticsDashboard Component State
```typescript
// Raw data
const [allData, setAllData] = useState<DataEntry[]>([]);
const [loading, setLoading] = useState(true);

// Computed data (no filter state in Analytics, uses all data)
const totalEntries = allData.length;
const totalBeneficiaries = allData.reduce(...);
const uniqueDistricts = new Set(...).size;

// Aggregations
const stateData = Array.from(...); // NEW
const geographicData = Array.from(...); // NEW
const districtData = Array.from(...);
```

---

## 🎨 UI Components Used

### Shadcn/UI Components
- **Select** - For dropdown filters
- **Card** - For content containers
- **Tabs** - For multi-view navigation
- **Table** - For data display
- **BarChart** - For visualizations (from Recharts)
- **LineChart** - For trend visualization
- **PieChart** - For distribution visualization

### Custom Styling
```css
/* Filter Card */
grid-cols-1 md:grid-cols-2 gap-4

/* Summary Cards */
grid-cols-1 md:grid-cols-4 gap-4

/* Tables */
overflow-x-auto (for horizontal scroll)
max-height-96 (for vertical scroll with sticky header)
text-right (for number alignment)
font-semibold (for emphasis)
text-green-600 (for beneficiary numbers)
```

---

## 📋 Component Hierarchy

```
Pages/Index.tsx
├─ Tabs (Role-based routing)
│
└─ Data Entry Tab
   └─ DataEntryForm
      └─ Facility & Scheme dropdowns
      
└─ Reports Tab
   └─ DataDashboard (NEW: State & District Filters)
      ├─ Geographic Filter Card
      │  ├─ State Select
      │  └─ District Select (cascading)
      ├─ Summary Stats (4 cards)
      ├─ Charts (conditional)
      │  ├─ Bar Chart (District entries)
      │  └─ Pie Chart (Budget distribution)
      └─ Data Table (8 columns with state)
      
└─ Analytics Tab
   └─ AnalyticsDashboard
      ├─ KPI Cards (6 total)
      └─ Tabs (5 total)
         ├─ Trends Tab
         ├─ Schemes Tab
         ├─ States Tab (NEW with 2 charts + 1 table)
         ├─ Districts Tab
         └─ Geographic Tab (NEW with 1 chart + 1 table)
```

---

## 🔍 Key Algorithms

### Cascading District Filter
```typescript
// When state changes, district options update
const availableDistricts = selectedState === "all" 
  ? districts 
  : [...new Set(
      allData
        .filter(d => d.stateName === selectedState)
        .map(d => d.districtName)
    )];
```

### Smart Filter Combination
```typescript
const filteredData = allData.filter(d => {
  const matchState = selectedState === "all" || d.stateName === selectedState;
  const matchDistrict = selectedDistrict === "all" || d.districtName === selectedDistrict;
  return matchState && matchDistrict;  // Both conditions must be true
});
```

### Dynamic Heading
```typescript
const heading = 
  selectedState === "all" && selectedDistrict === "all" ? "All Data Entries"
  : selectedState !== "all" && selectedDistrict === "all" ? `${selectedState} - Data Entries`
  : selectedState !== "all" && selectedDistrict !== "all" ? `${selectedState} - ${selectedDistrict} - Data Entries`
  : `${selectedDistrict} - Data Entries`;
```

### State Data Aggregation
```typescript
// Group by state, aggregate metrics
const stateData = Array.from(
  allData.reduce((accumulator, item) => {
    const stateName = item.stateName || 'Unknown';
    const current = accumulator.get(stateName) || { ...empty };
    current.beneficiaries += item.beneficiariesCovered;
    current.budget += item.budgetUtilized;
    current.entries += 1;
    current.districts.add(item.districtName);
    accumulator.set(stateName, current);
    return accumulator;
  }, new Map())
);
```

---

## 📊 Database Schema Impact

### health_facilities Collection
```json
{
  "_id": ObjectId,
  "name": "District Health Center B1",
  "facilityLevel": "District",
  "stateName": "State A",           // ← Used for enrichment
  "districtName": "District B",     // ← Used for enrichment
  "subdistrictName": "Subdistrict B1",
  "createdAt": Date
}
```

### health_data_entries Collection
```json
{
  "_id": ObjectId,
  "userId": ObjectId,
  "facilityId": ObjectId,           // ← References health_facilities
  "schemeId": ObjectId,             // ← References health_schemes
  "reportingMonth": "Nov 2024",
  "beneficiariesCovered": 1500,
  "budgetUtilized": 50000,
  "remarks": "...",
  "createdAt": Date
}
```

### API Response (enriched)
```json
{
  "_id": ObjectId,
  "facilityId": ObjectId,
  "facilityName": "District Health Center B1",    // ← Added
  "stateName": "State A",                         // ← Added (NEW)
  "districtName": "District B",                   // ← Added
  "schemeId": ObjectId,
  "schemeName": "Maternal Health Initiative",     // ← Added
  "reportingMonth": "Nov 2024",
  "beneficiariesCovered": 1500,
  "budgetUtilized": 50000,
  "remarks": "...",
  "createdAt": Date
}
```

---

## ✅ Type Definitions

### DataEntry Interface
```typescript
interface DataEntry {
  _id: string;
  facilityId: string;
  facilityName: string;
  districtName: string;
  stateName?: string;        // NEW - optional
  schemeName: string;
  reportingMonth: string;
  beneficiariesCovered: number;
  budgetUtilized: number;
  remarks: string;
  createdAt: string;
}
```

### DistrictSummary Interface
```typescript
interface DistrictSummary {
  district: string;
  totalEntries: number;
  totalBeneficiaries: number;
  totalBudget: number;
  facilities: number;
}
```

### StateData Type (inferred)
```typescript
type StateData = {
  name: string;
  beneficiaries: number;
  budget: number;
  entries: number;
  districts: number;
}
```

### GeographicData Type (inferred)
```typescript
type GeographicData = {
  name: string;
  state: string;
  district: string;
  beneficiaries: number;
  budget: number;
  entries: number;
}
```

---

**Last Updated**: November 18, 2024  
**Status**: Complete and Production Ready
