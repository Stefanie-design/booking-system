'use client';

import { useEffect, useMemo, useState } from 'react';

const initialState = {
  currentUser: 'Max Mustermann',
  view: 'day',
  role: 'employee',
  date: new Date().toISOString().slice(0, 10),
  desks: [
    { id: 'desk-a1', type: 'desk', name: 'Desk A1', area: 'Open Space A', blockedDates: [] },
    { id: 'desk-a2', type: 'desk', name: 'Desk A2', area: 'Open Space A', blockedDates: [] },
    { id: 'desk-b1', type: 'desk', name: 'Desk B1', area: 'Open Space B', blockedDates: [] },
  ],
  parking: [
    { id: 'park-01', type: 'parking', name: 'Parkplatz 01', area: 'Tiefgarage', blockedDates: [] },
    { id: 'park-02', type: 'parking', name: 'Parkplatz 02', area: 'Tiefgarage', blockedDates: [] },
  ],
  bookings: [],
};

const storeKey = 'github_booking_tool_v1';

function formatDate(dateString) {
  return new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium' }).format(new Date(dateString));
}

function getWeekDates(dateString) {
  const base = new Date(dateString);
  const day = base.getDay() || 7;
  const monday = new Date(base);
  monday.setDate(base.getDate() - day + 1);
  return Array.from({ length: 5 }).map((_, index) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + index);
    return d.toISOString().slice(0, 10);
  });
}

function summarize(resources, bookings, dates) {
  const totalSlots = resources.length * dates.length;
  const blocked = resources.reduce((sum, r) => sum + dates.filter((d) => r.blockedDates.includes(d)).length, 0);
  const booked = bookings.filter((b) => dates.includes(b.date)).length;
  const available = Math.max(totalSlots - blocked - booked, 0);
  const occupancy = totalSlots ? Math.round(((booked + blocked) / totalSlots) * 100) : 0;
  return { totalSlots, blocked, booked, available, occupancy };
}

export default function Page() {
  const [state, setState] = useState(initialState);
  const [newResource, setNewResource] = useState({ type: 'desk', name: '', area: '' });

  useEffect(() => {
    const raw = localStorage.getItem(storeKey);
    if (raw) {
      try {
        setState(JSON.parse(raw));
      } catch {}
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(storeKey, JSON.stringify(state));
  }, [state]);

  const resources = useMemo(() => [...state.desks, ...state.parking], [state.desks, state.parking]);
  const dates = state.view === 'week' ? getWeekDates(state.date) : [state.date];
  const deskStats = summarize(state.desks, state.bookings.filter((b) => b.type === 'desk'), dates);
  const parkingStats = summarize(state.parking, state.bookings.filter((b) => b.type === 'parking'), dates);

  function bookingFor(resourceId, date) {
    return state.bookings.find((b) => b.resourceId === resourceId && b.date === date);
  }

  function resourceStatus(resource, date) {
    if (resource.blockedDates.includes(date)) return 'blocked';
    if (bookingFor(resource.id, date)) return 'booked';
    return 'free';
  }

  function bookResource(resource, date) {
    if (resourceStatus(resource, date) !== 'free') return;
    const booking = {
      id: crypto.randomUUID(),
      resourceId: resource.id,
      type: resource.type,
      resourceName: resource.name,
      area: resource.area,
      date,
      user: state.currentUser,
    };
    setState((prev) => ({ ...prev, bookings: [...prev.bookings, booking] }));
  }

  function cancelBooking(id) {
    setState((prev) => ({ ...prev, bookings: prev.bookings.filter((b) => b.id !== id) }));
  }

  function toggleBlock(resourceId, date) {
    setState((prev) => {
      const update = (items) => items.map((item) => {
        if (item.id !== resourceId) return item;
        const exists = item.blockedDates.includes(date);
        return {
          ...item,
          blockedDates: exists ? item.blockedDates.filter((d) => d !== date) : [...item.blockedDates, date],
        };
      });
      return { ...prev, desks: update(prev.desks), parking: update(prev.parking) };
    });
  }

  function addResource() {
    if (!newResource.name.trim() || !newResource.area.trim()) return;
    const item = {
      id: crypto.randomUUID(),
      type: newResource.type,
      name: newResource.name.trim(),
      area: newResource.area.trim(),
      blockedDates: [],
    };
    setState((prev) => ({
      ...prev,
      desks: item.type === 'desk' ? [...prev.desks, item] : prev.desks,
      parking: item.type === 'parking' ? [...prev.parking, item] : prev.parking,
    }));
    setNewResource({ type: 'desk', name: '', area: '' });
  }

  function resetDemo() {
    setState(initialState);
  }

  const myBookings = state.bookings.filter((b) => b.user === state.currentUser).sort((a, b) => a.date.localeCompare(b.date));

  return (
    <main className="container">
      <div className="space-between" style={{ marginBottom: 24 }}>
        <div>
          <h1 className="h1">Buchungstool für GitHub</h1>
          <div className="small">Desk- und Parkplatzbuchung als direkt in GitHub hochladbares Next.js-Projekt.</div>
        </div>
        <div className="tabs">
          <button className={state.view === 'day' ? 'active' : ''} onClick={() => setState((p) => ({ ...p, view: 'day' }))}>Tagesansicht</button>
          <button className={state.view === 'week' ? 'active' : ''} onClick={() => setState((p) => ({ ...p, view: 'week' }))}>Wochenansicht</button>
          <button className={state.role === 'employee' ? 'active' : ''} onClick={() => setState((p) => ({ ...p, role: 'employee' }))}>Mitarbeiter</button>
          <button className={state.role === 'admin' ? 'active' : ''} onClick={() => setState((p) => ({ ...p, role: 'admin' }))}>Admin</button>
        </div>
      </div>

      <div className="notice" style={{ marginBottom: 20 }}>
        Demo-Login: <strong>{state.currentUser}</strong>. Für echte Teamnutzung kann dieses Projekt später an GitHub, Azure AD, Google oder Supabase Auth angebunden werden.
      </div>

      <div className="grid grid-2" style={{ marginBottom: 20 }}>
        <div className="card">
          <div className="h2">Buchungsparameter</div>
          <div className="grid grid-2">
            <div>
              <label>Name / Login</label>
              <input value={state.currentUser} onChange={(e) => setState((p) => ({ ...p, currentUser: e.target.value }))} />
            </div>
            <div>
              <label>Datum</label>
              <input type="date" value={state.date} onChange={(e) => setState((p) => ({ ...p, date: e.target.value }))} />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="h2">Auslastung</div>
          <div className="grid grid-2">
            <div>
              <div className="small">Schreibtische</div>
              <div><strong>{deskStats.booked}</strong> gebucht · <strong>{deskStats.blocked}</strong> gesperrt · <strong>{deskStats.available}</strong> frei</div>
            </div>
            <div>
              <div className="small">Parkplätze</div>
              <div><strong>{parkingStats.booked}</strong> gebucht · <strong>{parkingStats.blocked}</strong> gesperrt · <strong>{parkingStats.available}</strong> frei</div>
            </div>
          </div>
        </div>
      </div>

      {['desk', 'parking'].map((kind) => {
        const label = kind === 'desk' ? 'Schreibtische' : 'Parkplätze';
        const subset = resources.filter((r) => r.type === kind);
        return (
          <section className="card" key={kind} style={{ marginBottom: 20 }}>
            <div className="space-between">
              <div>
                <div className="h2">{label}</div>
                <div className="small">{state.view === 'week' ? 'Montag bis Freitag' : formatDate(state.date)}</div>
              </div>
            </div>
            <div className="grid grid-3" style={{ marginTop: 16 }}>
              {subset.map((resource) => (
                <div className="resource" key={resource.id}>
                  <div className="space-between">
                    <div>
                      <div className="h3" style={{ marginBottom: 4 }}>{resource.name}</div>
                      <div className="small">{resource.area}</div>
                    </div>
                  </div>
                  <div style={{ marginTop: 14 }}>
                    {dates.map((date) => {
                      const status = resourceStatus(resource, date);
                      const booking = bookingFor(resource.id, date);
                      return (
                        <div key={date} className={`resource ${status}`} style={{ marginBottom: 10, padding: 12 }}>
                          <div className="space-between">
                            <div>
                              <div><strong>{formatDate(date)}</strong></div>
                              <div className="small">
                                {status === 'free' && 'Frei verfügbar'}
                                {status === 'booked' && `Gebucht von ${booking.user}`}
                                {status === 'blocked' && 'Vom Admin gesperrt'}
                              </div>
                            </div>
                            <span className={`pill ${status}`}>
                              {status === 'free' ? 'Frei' : status === 'booked' ? 'Gebucht' : 'Gesperrt'}
                            </span>
                          </div>
                          <div className="row" style={{ marginTop: 10 }}>
                            {status === 'free' && <button className="primary" onClick={() => bookResource(resource, date)}>Buchen</button>}
                            {booking?.user === state.currentUser && <button className="secondary" onClick={() => cancelBooking(booking.id)}>Stornieren</button>}
                            {state.role === 'admin' && (
                              <button className="ghost" onClick={() => toggleBlock(resource.id, date)}>
                                {status === 'blocked' ? 'Sperre entfernen' : 'Sperren'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}

      <div className="grid grid-2">
        <section className="card">
          <div className="h2">Meine Buchungen</div>
          {myBookings.length === 0 ? (
            <div className="small">Noch keine Buchungen vorhanden.</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Datum</th>
                  <th>Typ</th>
                  <th>Ressource</th>
                  <th>Bereich</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {myBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td>{formatDate(booking.date)}</td>
                    <td>{booking.type === 'desk' ? 'Schreibtisch' : 'Parkplatz'}</td>
                    <td>{booking.resourceName}</td>
                    <td>{booking.area}</td>
                    <td><button className="secondary" onClick={() => cancelBooking(booking.id)}>Stornieren</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="card">
          <div className="h2">Admin</div>
          {state.role !== 'admin' ? (
            <div className="small">Wechsle oben auf „Admin“, um Ressourcen anzulegen oder Plätze zu sperren.</div>
          ) : (
            <>
              <div className="grid grid-2">
                <div>
                  <label>Typ</label>
                  <select value={newResource.type} onChange={(e) => setNewResource((p) => ({ ...p, type: e.target.value }))}>
                    <option value="desk">Schreibtisch</option>
                    <option value="parking">Parkplatz</option>
                  </select>
                </div>
                <div>
                  <label>Bereich</label>
                  <input value={newResource.area} onChange={(e) => setNewResource((p) => ({ ...p, area: e.target.value }))} placeholder="z. B. Open Space C" />
                </div>
              </div>
              <div style={{ marginTop: 12 }}>
                <label>Name</label>
                <input value={newResource.name} onChange={(e) => setNewResource((p) => ({ ...p, name: e.target.value }))} placeholder="z. B. Desk C3 oder Parkplatz 12" />
              </div>
              <div className="row" style={{ marginTop: 12 }}>
                <button className="primary" onClick={addResource}>Ressource anlegen</button>
                <button className="danger" onClick={resetDemo}>Demo zurücksetzen</button>
              </div>
              <div className="small" style={{ marginTop: 12 }}>Für eine echte interne Mehrbenutzer-Version sollten die Daten statt in localStorage in einer zentralen Datenbank gespeichert werden.</div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
