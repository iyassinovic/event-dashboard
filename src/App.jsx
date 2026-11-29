import { useState } from "react";
import Papa from 'papaparse';

const sampleAttendees = [
  { id: 1, name: "Omar Haddad", company: "Palmgate Logistics", jobTitle: "Operations Manager", city: "Dubai", session: "Leading Teams", status: "Attended", registeredOn: "2026-10-12" },
  { id: 2, name: "Layla Mansour", company: "Saltwater Media", jobTitle: "HR Director", city: "Abu Dhabi", session: "Trust at Work", status: "Registered" },
  { id: 3, name: "Khalid Rahman", company: "Harbor Lane Bank", jobTitle: "Team Lead", city: "Riyadh", session: "Leading Teams", status: "Cancelled", registeredOn: "2026-10-12"},
  { id: 4, name: "Noura Saleh", company: "Dune & Co", jobTitle: "Project Manager", city: "Dubai", session: "Trust at Work", status: "Attended", registeredOn: "2026-10-15"},
  { id: 5, name: "Faisal Qasim", company: "Palmgate Logistics", jobTitle: "Supervisor", city: "Doha", session: "Leading Teams", status: "Attended" },
  { id: 6, name: "Mariam Yousef", company: "Saltwater Media", jobTitle: "Marketing Lead", city: "Abu Dhabi", session: "Trust at Work", status: "Registered" },
];

function UploadArea({ setAttendees, setUploadError, label, primary }) {
    async function handleFileUpload(e) {
    const file = e.target.files[0];
    if(!file) return;
    e.target.value = ""

    if (!file.name.toLowerCase().endsWith(".csv")) {
      setUploadError(`${file.name} isn't a CSV. Save it as CSV and upload it again.`);
      return;
    }

    const text = await file.text();
    const result = Papa.parse(text, { header: true, skipEmptyLines: true });

    const rows = result.data.map((row, i) => ({ ...row, id: i + 1 }));

    if (rows.length === 0) {
      setUploadError(`${file.name} has no attendees in it. Check that it has a header row and at least one attendee, then upload it again.`);
      return;
    }
    
    const requiredColumns = [
      "name",
      "company",
      "jobTitle",
      "city",
      "session",
      "status",
    ];

    const missing = requiredColumns.filter(column => !result.meta.fields.includes(column));
    
    if (missing.length > 0) {
      setUploadError(`${file.name} is missing these columns: ${missing.join(', ')}. Add them and upload it again.`);
      return;
    }

    setUploadError(null)
    setAttendees(rows);
  }
  
  return (
  <div>
    <input className="sr-only peer" id="upload" type="file" accept=".csv" onChange={handleFileUpload}/>
      <label className={`font-bold flex gap-2 items-center px-5 py-3 border rounded-xl cursor-pointer transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 ${primary ? "bg-accent text-surface border-accent hover:opacity-90" : "text-accent bg-surface border-border hover:bg-row-hover"}`} htmlFor="upload">
        <img className={primary ? "brightness-0 invert" : ""} src="/images/upload.svg" alt=""/>
        {label}</label>
  </div>
  )
}

function FilterSelect({label, id, value, setValue, options, allLabel}){
  return (
    <div className="grid">
      <label className="sr-only" htmlFor={id}>{label}</label>
      <select id={id} className="border border-border rounded-xl px-4 py-3 bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent" value={value} onChange={(e) => setValue(e.target.value)}>
        <option value="All">{allLabel}</option>
        {options.map(option => <option key={option}>{option}</option>)}
      </select>
    </div>
  );
}

function FilterBar({attendees, searchText, setSearchText, cityFilter, setCityFilter, sessionFilter, setSessionFilter, statusFilter, setStatusFilter }) {
  
    const cities = attendees.map(attendee => attendee.city)
    const citiesOptions = Array.from(new Set(cities)).sort()

    const sessions = attendees.map(attendee => attendee.session)
    const sessionsOptions = Array.from(new Set(sessions)).sort()

    const statuses = attendees.map(attendee => attendee.status)
    const statusesOptions = Array.from(new Set(statuses)).sort()  
  
  return (
    <div className="flex justify-between items-center flex-wrap gap-4 p-6">
      <h2 className="text-xl font-bold">Attendees</h2>
      <div className="flex flex-wrap gap-4">
        <div className="grid">
          <label className="sr-only" htmlFor="search">Search</label>
          <input className="border border-border rounded-xl px-4 py-3 bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent w-72" id="search" type="text" placeholder="Search by name or company" value={searchText} onChange={(e) => setSearchText(e.target.value)}/>
        </div>
        <FilterSelect label="City" id="city-filter" value={cityFilter} setValue={setCityFilter} options={citiesOptions} allLabel="All cities"/>
        <FilterSelect label="Session" id="session-filter" value={sessionFilter} setValue={setSessionFilter} options={sessionsOptions} allLabel="All sessions"/>
        <FilterSelect label="Status" id="status-filter" value={statusFilter} setValue={setStatusFilter} options={statusesOptions} allLabel="All statuses"/>
      </div>
    </div>
  );
}

function StatCard({ label, value }) {

  return (
    <div className="bg-surface p-6 border border-border rounded-xl">
        <div className="text-sm text-ink-muted">{label}</div>
        <div className="text-3xl font-bold mt-1">{value}</div>
    </div>
  );
}

function HeadlineNumbers({ attendees }) {

  const totalRegistered = attendees.length;
  const attended = attendees.filter(attendee => attendee.status === 'Attended').length;
  const cancelled = attendees.filter(attendee => attendee.status === 'Cancelled').length;
  const attendanceRate = Math.round(totalRegistered === 0 ? 0 : attended / totalRegistered * 100);


  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <StatCard label="Total Registered" value={totalRegistered}/>
      <StatCard label="Attended" value={attended}/>
      <StatCard label="Cancelled" value={cancelled}/>
      <StatCard label="Attendance rate" value={attendanceRate + "%"}/>
    </div>
  );
}

function AttendeeTable({ attendees, searchText, cityFilter, sessionFilter, statusFilter}) {

  const filteredAttendees = attendees.filter(attendee => {
    const matchesSearch = attendee.name.toLowerCase().includes(searchText.toLowerCase()) || attendee.company.toLowerCase().includes(searchText.toLowerCase());
    const matchesCity = cityFilter === "All" || attendee.city === cityFilter;
    const matchesSession = sessionFilter === "All" || attendee.session === sessionFilter;
    const matchesStatus = statusFilter === "All" || attendee.status === statusFilter;

    return matchesSearch && matchesCity && matchesSession && matchesStatus;
  });

  const rows = filteredAttendees.map(attendee =>
    <tr key={attendee.id} className="border-t border-border hover:bg-row-hover transition-colors">
      <td className="px-6 py-4 whitespace-nowrap font-bold">{attendee.name}</td>
      <td className="px-6 py-4 whitespace-nowrap">{attendee.company}</td>
      <td className="px-6 py-4 whitespace-nowrap">{attendee.jobTitle}</td>
      <td className="px-6 py-4 whitespace-nowrap">{attendee.city}</td>
      <td className="px-6 py-4 whitespace-nowrap">{attendee.session}</td>
      <td className="px-6 py-4 whitespace-nowrap">{attendee.status}</td>
      <td className="px-6 py-4 whitespace-nowrap">{attendee.registeredOn}</td>
    </tr>
  );

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead className="bg-background border-y border-border text-ink-muted font-medium">
          <tr>
            <th className="px-6 py-4 whitespace-nowrap text-left">Name</th>
            <th className="px-6 py-4 whitespace-nowrap text-left">Company</th>
            <th className="px-6 py-4 whitespace-nowrap text-left">Job Title</th>
            <th className="px-6 py-4 whitespace-nowrap text-left">City</th>
            <th className="px-6 py-4 whitespace-nowrap text-left">Session</th>
            <th className="px-6 py-4 whitespace-nowrap text-left">Status</th>
            <th className="px-6 py-4 whitespace-nowrap text-left">Registered on</th>
          </tr>
        </thead>
        <tbody>{rows}</tbody>
      </table>
    </div>
  );
}

export default function App() {
  const [searchText, setSearchText] = useState('');
  const [cityFilter, setCityFilter] = useState('All');
  const [sessionFilter, setSessionFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [attendees, setAttendees] = useState([]);
  const [uploadError, setUploadError] = useState(null)
  
  return (
  <div className="flex flex-col bg-background min-h-screen text-ink">
    <header className="flex gap-4 items-center bg-surface px-8 py-4 border-b border-border">
      <img src="/images/ED-icon.svg" alt="" />
      <span className="text-xl font-bold">Event Dashboard</span>
    </header>
    <main className="flex flex-1 flex-col gap-6 p-8">
        {attendees.length === 0 ? 
      <div className="flex flex-1 flex-col items-center justify-center gap-6 text-center bg-surface border-2 border-dashed border-accent/40 rounded-xl p-8">
        <div className="bg-row-hover p-3 rounded-xl">
          <img className="w-6 h-6" src="/images/upload.svg" alt="" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Upload your attendee list here</h1>
          {uploadError && <div role="alert" className="flex gap-1 items-center">
          <img src="/images/error.svg" alt="" />
          <p className="text-error">{uploadError}</p>
          </div>}
          <p className="text-ink-muted mt-2">Choose a CSV with name, company, job title, city, session and status columns</p>
        </div>
        <div className="flex flex-wrap justify-center gap-4">
          <UploadArea setAttendees={setAttendees} setUploadError={setUploadError} label="Choose CSV file" primary/>
          <button className="text-accent font-bold bg-surface px-5 py-3 border border-border rounded-xl cursor-pointer hover:bg-row-hover transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2" onClick={() => { setUploadError(null); setAttendees(sampleAttendees); }} type="button">Try with sample data</button>
        </div>
      </div> : 
      <>
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Your attendees at a glance</h1>
            {uploadError && <div role="alert" className="flex gap-1 items-center mt-1">
            <img src="/images/error.svg" alt="" />
            <p className="text-error">{uploadError}</p>
            </div>}
          </div>
          <UploadArea setAttendees={setAttendees} setUploadError={setUploadError} label="Upload other file"/>
        </div>
        <HeadlineNumbers attendees={attendees}/>
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <FilterBar attendees={attendees} searchText={searchText} setSearchText={setSearchText} cityFilter={cityFilter} setCityFilter={setCityFilter} sessionFilter={sessionFilter} setSessionFilter={setSessionFilter} statusFilter={statusFilter} setStatusFilter={setStatusFilter}/>
          <AttendeeTable attendees={attendees} searchText={searchText} cityFilter={cityFilter} sessionFilter={sessionFilter} statusFilter={statusFilter}/>
        </div>
      </>}
    </main>
  </div>
  );
}