let turnos = JSON.parse(localStorage.getItem("turnos")) || [];

mostrarTurnos();

document.addEventListener("DOMContentLoaded", iniciarApp);

function iniciarApp(){

document
.getElementById("btnExportar")
.addEventListener("click", exportarPDF);

document
.getElementById("btnAgregar")
.addEventListener("click", agregarTurno);

document
.getElementById("btnModoOscuro")
.addEventListener("click", toggleDark);

}


// =================
// AGREGAR
// =================
function agregarTurno(){

let nombre = nombreInput().value;
let fecha = fechaInput().value;
let estado = estadoInput().value;
let hora = document.getElementById("hora").value;
let profesional = document.getElementById("profesional").value;

if(nombre==="" || fecha==="" || hora===""){
alert("Complete todos los datos");
return;
}

let ocupado = turnos.find(t =>
t.fecha === fecha &&
t.hora === hora &&
t.profesional === profesional
);

if(ocupado){
alert("Ese horario ya está ocupado");
return;
}

turnos.push({
id:Date.now(),
nombre,
fecha,
hora,
estado,
profesional
});

guardar();
limpiar();
mostrarTurnos();
}


// =================
// MOSTRAR
// =================

document
.getElementById("listaTurnos")
.addEventListener("click", function(e){

if(e.target.classList.contains("btnEliminar")){
eliminar(Number(e.target.dataset.id));
}

if(e.target.classList.contains("btnEditar")){
editar(Number(e.target.dataset.id));
}

});

function mostrarTurnos(lista = turnos){

let ul = document.getElementById("listaTurnos");
ul.innerHTML="";

lista.forEach(t => {

let color;

switch(t.estado){
case "pendiente":
color="orange";
break;
case "confirmado":
color="green";
break;
case "cancelado":
color="red";
break;
}

ul.innerHTML += `
<li style="border-left:6px solid ${color}">
<b>${t.nombre}</b>
<br>
Profesional: 👨‍⚕️ ${t.profesional}
<br>
Fecha: ${t.fecha} | Estado: ${t.estado}
Hora: ${t.hora}

<button class="btnEliminar" data-id="${t.id}">
Eliminar
</button>

<button class="btnEditar" data-id="${t.id}">
Editar
</button>

</li>
`;
});

estadisticas();
}

// =================
// EDITAR
// =================
function editar(id){

let turno = turnos.find(t=>t.id===id);

nombreInput().value = turno.nombre;
fechaInput().value = turno.fecha;
estadoInput().value = turno.estado;

eliminar(id);
}


// =================
// ELIMINAR
// =================
function eliminar(id){
turnos = turnos.filter(t=>t.id!==id);
guardar();
mostrarTurnos();
}


// =================
// FILTRAR
// =================
function filtrar(){

let texto = document.getElementById("buscar").value.toLowerCase();
let estadoFiltro = document.getElementById("filtroEstado").value;

let filtrados = turnos.filter(t=>{

let coincideNombre = t.nombre.toLowerCase().includes(texto);

if(estadoFiltro==="todos")
return coincideNombre;

return coincideNombre && t.estado===estadoFiltro;

});

mostrarTurnos(filtrados);
}


// =================
// ESTADISTICAS
// =================
function estadisticas(){

let pendientes = turnos.filter(t=>t.estado==="pendiente").length;
let confirmados = turnos.filter(t=>t.estado==="confirmado").length;
let cancelados = turnos.filter(t=>t.estado==="cancelado").length;

document.getElementById("estadisticas").innerHTML=
`Pendientes:${pendientes} | Confirmados:${confirmados} | Cancelados:${cancelados}`;
}


// =================
// LOCALSTORAGE
// =================
function guardar(){
localStorage.setItem("turnos",JSON.stringify(turnos));
}


// =================
// FETCH API
// =================
let profesionales = [];

async function cargarProfesionales(){

let res = await fetch(
"https://jsonplaceholder.typicode.com/users"
);

let data = await res.json();

profesionales = data;

let select = document.getElementById("profesional");

select.innerHTML="<option>Seleccione Profesional</option>";

data.forEach(p=>{

select.innerHTML += `
<option value="${p.name}">
${p.name}
</option>
`;

});

}

cargarProfesionales();


// =================
// HELPERS
// =================
function nombreInput(){
return document.getElementById("nombre");
}

function fechaInput(){
return document.getElementById("fecha");
}

function estadoInput(){
return document.getElementById("estado");
}

function limpiar(){
nombreInput().value="";
fechaInput().value="";

document.getElementById("profesional").selectedIndex = 0;
document.getElementById("hora").selectedIndex = 0;
document.getElementById("estado").selectedIndex = 0;
}

function toggleDark(){

document.body.classList.toggle("dark");

if(document.body.classList.contains("dark")){
localStorage.setItem("dark",true);
}else{
localStorage.removeItem("dark");
}

}

if(localStorage.getItem("dark")){
document.body.classList.add("dark");
}

async function exportarPDF(){

const { jsPDF } = window.jspdf;
const doc = new jsPDF();

doc.text("Listado de Turnos",20,20);

let y = 40;

turnos.forEach(t=>{
doc.text(
`${t.nombre} - ${t.fecha} - ${t.estado} - ${t.hora} - ${t.profesional}`,
20,
y
);
y+=10;
});

doc.save("turnos.pdf");
}

const horariosDisponibles = [
"08:00",
"09:00",
"10:00",
"11:00",
"12:00",
"14:00",
"15:00",
"16:00",
"17:00"
];

function cargarHorarios(){

let select = document.getElementById("hora");
select.innerHTML="<option>Seleccione horario</option>";

horariosDisponibles.forEach(h=>{
select.innerHTML += `<option value="${h}">${h}</option>`;
});

}

cargarHorarios();