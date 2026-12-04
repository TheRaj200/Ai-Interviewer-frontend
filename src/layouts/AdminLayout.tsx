import {LayoutDashboard,ShieldCheck,Layers,FileText,Sparkles,Users,Video,Terminal} from 'lucide-react';
import {WorkspaceShell} from '../components/layout/AppShell';
const navigation=[{to:'/admin',label:'Overview',icon:LayoutDashboard,end:true},{to:'/admin/users',label:'Users',icon:Users},{to:'/admin/interviews',label:'Interviews',icon:Video},{to:'/admin/logs',label:'System logs',icon:Terminal},{to:'/admin/topics',label:'Topics',icon:Layers},{to:'/admin/questions',label:'Question bank',icon:FileText},{to:'/admin/settings',label:'AI settings',icon:Sparkles}];
export function AdminLayout(){return <WorkspaceShell navigation={navigation} brand="Admin Console" heading="Administration" mark={ShieldCheck} switchTo="/dashboard" switchLabel="Switch to personal workspace"/>;}
