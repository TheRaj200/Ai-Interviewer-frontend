import {LayoutDashboard,ShieldCheck,Layers,FileText,Sparkles} from 'lucide-react';
import {WorkspaceShell} from '../components/layout/AppShell';
const navigation=[{to:'/admin',label:'Overview',icon:LayoutDashboard,end:true},{to:'/admin/topics',label:'Topics',icon:Layers},{to:'/admin/questions',label:'Question bank',icon:FileText},{to:'/admin/settings',label:'AI settings',icon:Sparkles}];
export function AdminLayout(){return <WorkspaceShell navigation={navigation} brand="Admin Console" heading="Administration" mark={ShieldCheck} switchTo="/dashboard" switchLabel="Switch to personal workspace"/>;}
