import { useState, useEffect } from "react";
import { auth, db } from "./firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import { doc, setDoc, getDoc, collection, getDocs } from "firebase/firestore";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("patient");
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [pain, setPain] = useState("");
  const [mood, setMood] = useState("");
  const [sleep, setSleep] = useState("");
  const [notes, setNotes] = useState("");
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientSymptoms, setPatientSymptoms] = useState([]);
  const [riskLevel, setRiskLevel] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);

        const docRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(docRef);


        if (docSnap.exists()) {
          const role = docSnap.data().role;
          setUserRole(role);


        }
      } else {
        setUser(null);
        setUserRole(null);
      }
    });

    return () => unsubscribe();
  }, []);
  useEffect(() => {
    const fetchPatients = async () => {
      if (userRole === "doctor") {
        const querySnapshot = await getDocs(collection(db, "users"));
        const patientList = [];

        querySnapshot.forEach((docItem) => {
          if (docItem.data().role === "patient") {
            patientList.push({ id: docItem.id, ...docItem.data() });
          }
        });

        setPatients(patientList);
      }
    };

    fetchPatients();
  }, [userRole]);

  const handleSignup = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      await setDoc(doc(db, "users", userCredential.user.uid), {
        email: email,
        role: role,
      });

      alert("User Registered Successfully!");
    } catch (error) {
      alert(error.message);
    }
  };


  const handleLogin = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      alert("Login Successful!");
    } catch (error) {
      alert(error.message);
    }
  };

  const handleSubmitSymptom = async () => {
    try {
      await setDoc(doc(db, "symptoms", Date.now().toString()), {
        patientId: user.uid,
        pain: Number(pain),
        mood: Number(mood),
        sleep: Number(sleep),
        notes: notes,
        date: new Date()
      });

      alert("Symptom Submitted!");
      setPain("");
      setMood("");
      setSleep("");
      setNotes("");
    } catch (error) {
      alert(error.message);
    }
  };
  const handleSelectPatient = async (patient) => {
    setSelectedPatient(patient);

    const querySnapshot = await getDocs(collection(db, "symptoms"));
    const symptomsList = [];

    querySnapshot.forEach((docItem) => {
      const data = docItem.data();
      if (data.patientId === patient.id) {
        symptomsList.push(data);
      }
    });

    setPatientSymptoms(symptomsList);
    // Calculate average pain
    if (symptomsList.length > 0) {
      const totalPain = symptomsList.reduce((sum, item) => sum + item.pain, 0);
      const avgPain = totalPain / symptomsList.length;

      if (avgPain <= 3) {
        setRiskLevel("Green - Stable");
      } else if (avgPain <= 6) {
        setRiskLevel("Yellow - Monitor");
      } else {
        setRiskLevel("Red - High Risk");
      }
    } else {
      setRiskLevel("No Data");
    }
  };
  const handleLogout = async () => {
    await signOut(auth);
  };

  if (user) {
    return (
      <div style={{ padding: "50px" }}>
        <h2>Welcome {user.email}</h2>
        <h3>Role: {userRole}</h3>

        {userRole === "doctor" && (
          <div>
            <h2>Doctor Dashboard</h2>

            <h3>Patients:</h3>

            {patients.length === 0 && <p>No patients found.</p>}

            {patients.map((patient) => (
              <div key={patient.id} style={{ marginBottom: "10px" }}>
                <button onClick={() => handleSelectPatient(patient)}>
                  {patient.email}
                </button>
              </div>
            ))}

            {selectedPatient && (
              <div style={{ marginTop: "20px" }}>
                <h3>Selected Patient:</h3>
                <p>{selectedPatient.email}</p>
                <h3>Risk Status: {riskLevel}</h3>

                <h3>Symptoms:</h3>

                {patientSymptoms.length === 0 && <p>No symptom records found.</p>}

                {patientSymptoms.map((symptom, index) => (
                  <div key={index} style={{ border: "1px solid black", padding: "10px", marginBottom: "10px" }}>
                    <p>Pain: {symptom.pain}</p>
                    <p>Mood: {symptom.mood}</p>
                    <p>Sleep: {symptom.sleep}</p>
                    <p>Notes: {symptom.notes}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        {userRole === "patient" && (
          <div>
            <h2>Patient Dashboard</h2>

            <input
              type="number"
              placeholder="Pain Level (1-10)"
              value={pain}
              onChange={(e) => setPain(e.target.value)}
            />
            <br /><br />

            <input
              type="number"
              placeholder="Mood (1-5)"
              value={mood}
              onChange={(e) => setMood(e.target.value)}
            />
            <br /><br />

            <input
              type="number"
              placeholder="Sleep Hours"
              value={sleep}
              onChange={(e) => setSleep(e.target.value)}
            />
            <br /><br />

            <textarea
              placeholder="Notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            <br /><br />

            <button onClick={handleSubmitSymptom}>Submit</button>
          </div>
        )}

        <button onClick={handleLogout}>Logout</button>
      </div>
    );
  }

  return (
    <div style={{ padding: "50px" }}>
      <h2>Recovery Companion Login</h2>

      <input
        type="email"
        placeholder="Enter Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <br /><br />

      <input
        type="password"
        placeholder="Enter Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <br /><br />

      <label>Select Role:</label>
      <br />
      <select value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="patient">Patient</option>
        <option value="doctor">Doctor</option>
      </select>
      <br /><br />

      <button onClick={handleSignup}>Sign Up</button>
      <button onClick={handleLogin}>Login</button>
    </div>
  );
}

export default App;