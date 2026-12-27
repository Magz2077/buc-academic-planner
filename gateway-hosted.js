async function gateway(action,payload,rev,user){
 const res=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,payload,rev,user})})
 if(res.status===401)return null
 if(!res.headers.get('content-type')?.includes('application/json'))throw Error('Sign in again or reload.')
 const result=await res.json()
 if(!res.ok)throw Error(result.error||'Unable to connect')
 return result
}
function loginUI(){return '<a href="/signin-with-chatgpt?return_to=/" target="_top">Sign in or sign up with ChatGPT</a>'}
function signOut(){location.assign('/signout-with-chatgpt?return_to=/')}
