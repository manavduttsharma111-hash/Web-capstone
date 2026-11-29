import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Members from './pages/Members';
import Schedule from './pages/Schedule';
import Reports from './pages/Reports';
export default function App() {
 return <BrowserRouter><AuthProvider><Routes>
  <Route path="/login" element={<Auth mode="login"/>}/><Route path="/register" element={<Auth mode="register"/>}/>
  <Route element={<ProtectedRoute><Layout/></ProtectedRoute>}>
   <Route path="/" element={<Dashboard/>}/><Route path="/members" element={<Members/>}/><Route path="/schedule" element={<Schedule/>}/><Route path="/reports" element={<Reports/>}/>
  </Route><Route path="*" element={<Auth mode="login"/>}/>
 </Routes></AuthProvider></BrowserRouter>;
}
