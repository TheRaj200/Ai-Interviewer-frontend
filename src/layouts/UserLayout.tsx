import {BookOpen,LayoutDashboard,Terminal,Settings,Video,History,Trophy,CircleHelp,ChartNoAxesCombined} from 'lucide-react';
import {WorkspaceShell} from '../components/layout/AppShell';
import {useProfile} from '../features/admin/access';
const navigation=[{to:'/dashboard',label:'Overview',icon:LayoutDashboard},{to:'/practice',label:'Practice',icon:BookOpen},{to:'/interviews',label:'Interviews',icon:Video},{to:'/history',label:'History',icon:History},{to:'/performance',label:'Performance',icon:ChartNoAxesCombined},{to:'/leaderboard',label:'Leaderboard',icon:Trophy},{to:'/settings',label:'Settings',icon:Settings},{to:'/help',label:'Help',icon:CircleHelp}];
export function UserLayout(){
 const profile=useProfile();
 return <WorkspaceShell navigation={navigation} brand="AI Interviewer" heading="Personal workspace" mark={Terminal} {...(profile.data?.data.role==='admin'?{switchTo:'/admin',switchLabel:'Switch to admin console'}:{})}/>;
}
