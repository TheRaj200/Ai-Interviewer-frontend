import { getQuickJS, shouldInterruptAfterDeadline } from 'quickjs-emscripten';

self.onmessage = async (event: MessageEvent<{code:string;input:string}>) => {
  const {code,input}=event.data;
  if(typeof code!=='string'||code.length>60000||typeof input!=='string'||input.length>10000){self.postMessage({ok:false,error:'Input exceeds limit',logs:[]});return;}
  const logs:string[]=[];
  let outputLength=0;
  try {
    const data:unknown=JSON.parse(input);
    const module=await getQuickJS();
    const runtime=module.newRuntime();
    try {
      runtime.setMemoryLimit(16*1024*1024);
      runtime.setMaxStackSize(512*1024);
      runtime.setInterruptHandler(shouldInterruptAfterDeadline(Date.now()+1500));
      const vm=runtime.newContext();
      try {
        const consoleObject=vm.newObject();
        try {
          const log=vm.newFunction('log',(...args)=>{
            if(logs.length>=100||outputLength>=12000)return;
            const text=args.slice(0,10).map(arg=>vm.typeof(arg)==='string'?vm.getString(arg).slice(0,1000):vm.typeof(arg)==='object'?'[object]':vm.getString(arg).slice(0,1000)).join(' ').slice(0,12000-outputLength);
            logs.push(text);outputLength+=text.length;
          });
          try {vm.setProp(consoleObject,'log',log);vm.setProp(consoleObject,'error',log);vm.setProp(consoleObject,'warn',log);vm.setProp(vm.global,'console',consoleObject);} finally {log.dispose();}
        } finally {consoleObject.dispose();}
        // Input is JSON encoded twice to avoid interpreting it as source.
        const source='const input = JSON.parse('+JSON.stringify(JSON.stringify(data))+');\n'+code+'\n;typeof solve === "function" ? JSON.stringify(solve(input)) : undefined;';
        const result=vm.evalCode(source,'solution.js');
        if(result.error){
          result.error.dispose();
          self.postMessage({ok:false,error:'Execution failed: syntax, runtime, memory or time limit error.',logs});
        }else{
          try {
            const value=vm.typeof(result.value)==='undefined'?'':vm.getString(result.value).slice(0,12000);
            self.postMessage({ok:true,value,logs});
          }finally{result.value.dispose();}
        }
      }finally{vm.dispose();}
    }finally{runtime.dispose();}
  }catch{self.postMessage({ok:false,error:'Invalid JSON input or sandbox initialization failed.',logs});}
};
