document.addEventListener("DOMContentLoaded",()=>{
  const loginForm=document.querySelector("#login-form");
  const registerForm=document.querySelector("#register-form");
  if(loginForm) loginForm.addEventListener("submit",async e=>{
    e.preventDefault();
    const message=document.querySelector("#form-message");
    const email=document.querySelector("#email").value.trim();
    const password=document.querySelector("#password").value;
    try{
      const data=await apiRequest("/auth/login",{method:"POST",body:JSON.stringify({email,password})});
      saveSession(data);
      showMessage(message,data.message||"Login successful.","success");
      setTimeout(()=>window.location.href="dashboard.html",500);
    }catch(error){showMessage(message,error.message);}
  });
  if(registerForm) registerForm.addEventListener("submit",async e=>{
    e.preventDefault();
    const message=document.querySelector("#form-message");
    const name=document.querySelector("#name").value.trim();
    const roll_no=document.querySelector("#roll_no").value.trim();
    const email=document.querySelector("#email").value.trim();
    const password=document.querySelector("#password").value;
    const confirm=document.querySelector("#confirm_password").value;
    if(password!==confirm){showMessage(message,"Passwords do not match.");return;}
    try{
      const data=await apiRequest("/auth/register",{method:"POST",body:JSON.stringify({name,roll_no,email,password})});
      showMessage(message,data.message||"Registration successful. Please log in.","success");
      registerForm.reset();
      setTimeout(()=>window.location.href="login.html",900);
    }catch(error){showMessage(message,error.message);}
  });
});
