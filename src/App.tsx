import { Navigate, Route, Routes } from 'react-router-dom'
import AuthPage from './pages/AuthPage'
import ProtectedRoute from './components/ProtectedRoute'
import VerifyEmail from './pages/VerifyEmail'
import CompleteProfile from './pages/CompleteProfile'
import Landing from './pages/Landing'
import CommunityApp from './community/CommunityApp'
export default function App() {
 return <Routes><Route path="/" element={<Landing/>}/><Route path="/login" element={<AuthPage key="login" mode="login"/>}/><Route path="/signup" element={<AuthPage key="signup" mode="signup"/>}/><Route path="/forgot-password" element={<AuthPage key="reset" mode="reset"/>}/><Route path="/demo/*" element={<CommunityApp key="demo" demo/>}/><Route path="/verify-email" element={<VerifyEmail/>}/><Route element={<ProtectedRoute key="onboarding"/>}><Route path="/complete-profile" element={<CompleteProfile/>}/></Route><Route element={<ProtectedRoute key="dashboard"/>}><Route path="/dashboard/*" element={<CommunityApp key="live"/>}/></Route><Route path="*" element={<Navigate to="/" replace/>}/></Routes>
}
