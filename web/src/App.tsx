import { lazy, Suspense } from "react";
import { Route, Routes, Navigate } from "react-router-dom";
import { Brand } from "./components/Brand";

const Marketing = lazy(() => import("./pages/Marketing"));
const PublicPages = lazy(() => import("./pages/PublicPages"));
const Workspace = lazy(() => import("./pages/Workspace"));
const Auth = lazy(() => import("./pages/Auth"));
const DemoEntry = lazy(() => import("./pages/DemoEntry"));

function LoadingScreen() {
  return <div className="grid min-h-screen place-items-center bg-[#09090d] text-white">
    <div className="text-center"><div className="mb-6 flex justify-center"><Brand/></div><div className="mx-auto h-7 w-7 animate-spin rounded-full border-2 border-violet-300/20 border-t-violet-300"/></div>
  </div>;
}

export default function App() {
  return <Suspense fallback={<LoadingScreen/>}>
    <Routes>
      <Route path="/" element={<Marketing/>}/>
      <Route path="/platform" element={<PublicPages page="platform"/>}/>
      <Route path="/solutions" element={<PublicPages page="solutions"/>}/>
      <Route path="/resources" element={<PublicPages page="resources"/>}/>
      <Route path="/pricing" element={<PublicPages page="pricing"/>}/>
      <Route path="/about" element={<PublicPages page="about"/>}/>
      <Route path="/contact" element={<PublicPages page="contact"/>}/>
      <Route path="/login" element={<Auth mode="login"/>}/>
      <Route path="/signup" element={<Auth mode="signup"/>}/>
      <Route path="/demo" element={<DemoEntry/>}/>
      <Route path="/app/*" element={<Workspace/>}/>
      <Route path="/client/*" element={<Workspace clientMode/>}/>
      <Route path="*" element={<Navigate to="/" replace/>}/>
    </Routes>
  </Suspense>;
}
