const API_BASE = "https://campusfind-backend-3sos.onrender.com/api";

function getToken(){ return localStorage.getItem("campusfind_token"); }
function getUser(){ try{return JSON.parse(localStorage.getItem("campusfind_user")||"null");}catch{return null;} }
function saveSession(data){
  if(data.token) localStorage.setItem("campusfind_token",data.token);
  if(data.user) localStorage.setItem("campusfind_user",JSON.stringify(data.user));
}
function clearSession(){
  localStorage.removeItem("campusfind_token");
  localStorage.removeItem("campusfind_user");
}
async function apiRequest(path, options={}){
  const headers={"Content-Type":"application/json",...(options.headers||{})};
  if(getToken()) headers.Authorization=`Bearer ${getToken()}`;
  const response=await fetch(`${API_BASE}${path}`,{...options,headers});
  let data={};
  try{data=await response.json();}catch{}
  if(!response.ok) throw new Error(data.message||`Request failed (${response.status})`);
  return data;
}
function showMessage(element,message,type="error"){
  if(!element)return;
  element.textContent=message;
  element.className=`message show ${type}`;
}
function logout(){
  clearSession();
  window.location.href="login.html";
}
function requireLogin(){
  if(!getToken()){window.location.href="login.html";return false;}
  return true;
}
function setNav() {
    const user = getUser();
    const loggedIn = !!getToken();

    document.querySelectorAll("[data-guest-only]")
        .forEach(el => {
            el.hidden = loggedIn;
        });

    document.querySelectorAll("[data-auth-only]")
        .forEach(el => {
            el.hidden = !loggedIn;
        });

    const name = document.querySelector("[data-user-name]");

    if (name) {
        name.textContent = user?.name || "Student";
    }

    document.querySelectorAll("[data-logout]")
        .forEach(btn => {
            btn.addEventListener("click", e => {
                e.preventDefault();
                logout();
            });
        });
}
document.addEventListener("DOMContentLoaded",setNav);
