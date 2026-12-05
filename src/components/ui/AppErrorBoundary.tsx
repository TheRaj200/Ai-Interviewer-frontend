import { Component } from 'react';
import type { ReactNode, ErrorInfo } from 'react';
import { ErrorState } from './States';
export class AppErrorBoundary extends Component<{children:ReactNode;fullPage?:boolean},{failed:boolean;reference:string}> {
 state={failed:false,reference:''};
 static getDerivedStateFromError(){return {failed:true};}
 componentDidCatch(error:Error,info:ErrorInfo){
  const reference='UI-'+Math.random().toString(36).slice(2,10).toUpperCase();
  this.setState({reference});
  // Avoid sending raw exception strings, user data or credentials to a server.
  console.error('UI render failure',reference,error.name,info.componentStack);
 }
 render(){
  if(!this.state.failed)return this.props.children;
  return <ErrorState fullPage={this.props.fullPage??true} title="This page couldn't load" description="An unexpected application error occurred. Retry this page or return to the workspace. Your account has not been changed." {...(this.state.reference?{code:this.state.reference}:{})} onRetry={()=>window.location.reload()} retryLabel="Reload page" onBack={()=>window.location.assign('/home')}/>;
 }
}
