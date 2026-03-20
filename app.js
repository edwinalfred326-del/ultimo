// 🔥 Configuración Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDYGVQ5zJaE4UTsUFO5vatX-I8IT04ntUc",
  authDomain: "eatdzzz-3e6ef.firebaseapp.com",
  projectId: "eatdzzz-3e6ef",
  storageBucket: "eatdzzz-3e6ef.firebasestorage.app",
  messagingSenderId: "1058737307016",
  appId: "1:1058737307016:web:dff7a357f4610447008e3d",
  measurementId: "G-8K89CGXC43"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
const storage = firebase.storage();

// Crear usuario
function crearUsuario() {
    const email = document.getElementById("newEmail").value;
    const password = document.getElementById("newPassword").value;
    if(!email || !password) return alert("Completa ambos campos");
    auth.createUserWithEmailAndPassword(email, password)
        .then(()=>{alert("Usuario creado"); document.getElementById("newEmail").value=""; document.getElementById("newPassword").value="";})
        .catch(error=>alert(error.message));
}

// Login
function login() {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;
    auth.signInWithEmailAndPassword(email, password)
        .then(()=>window.location="dashboard.html")
        .catch(error=>alert(error.message));
}

// Logout
function logout() {
    auth.signOut().then(()=>window.location="index.html");
}

// Validar cédula
function validarCedula(c){ return /^\d{3}-\d{7}-\d{1}$/.test(c); }

// Guardar cliente
async function guardarCliente() {
    const nombre=document.getElementById("nombre").value;
    const cedula=document.getElementById("cedula").value;
    const estado=document.getElementById("estado").value;
    const roja=document.getElementById("roja").value;
    const fotoInput=document.getElementById("foto");
    if(!nombre||!cedula||!fotoInput.files[0]) return alert("Completa todos los campos");
    if(!validarCedula(cedula)) return alert("Cédula inválida");
    const file=fotoInput.files[0];
    const ref=storage.ref("clientes/"+Date.now());
    await ref.put(file);
    const url=await ref.getDownloadURL();
    await db.collection("clientes").add({nombre,cedula,foto:url,estado,roja,fecha:new Date()});
    alert("Cliente guardado"); cargarClientes();
}

// Cargar clientes
function cargarClientes(){
    db.collection("clientes").orderBy("fecha","desc").onSnapshot(snapshot=>{
        const cont=document.getElementById("clientes");
        cont.innerHTML="";
        snapshot.forEach(doc=>{
            const c=doc.data();
            let color=c.roja==="si"?"#f8d7da":c.estado==="pagado"?"#d4edda":"#fff3cd";
            cont.innerHTML+=`<div style="background:${color}; padding:10px; margin:5px;">
            <img src="${c.foto}" width="50" style="border-radius:50%;"><br>
            <b>${c.nombre}</b><br>${c.cedula}<br>
            Estado: ${c.estado} | Lista Roja: ${c.roja}</div>`;
        });
    });
}

// Auto login check
auth.onAuthStateChanged(user=>{
    if(user&&window.location.pathname.includes("index.html")) window.location="dashboard.html";
    if(!user&&window.location.pathname.includes("dashboard.html")) window.location="index.html";
});

// Inicializar clientes si estás en dashboard
if(window.location.pathname.includes("dashboard.html")) cargarClientes();