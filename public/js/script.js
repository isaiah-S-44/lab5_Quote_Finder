// alert("script.js loaded");

//Event listeners
let authorLinks = document.querySelectorAll("a");
for (authorLink of authorLinks) {
    authorLink.addEventListener("click", getAuthorInfo);
}

async function getAuthorInfo() {
    const myModal = new bootstrap.Modal(document.getElementById('authorModal'))
    myModal.show();
    let url = `/api/author/${this.id}`;
    let response = await fetch(url);
    let data = await response.json();
    // console.log(data);
    let authorInfo = document.querySelector("#authorInfo");
    let dob = new Date(data[0].dob).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    let dod = new Date(data[0].dod).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    authorInfo.innerHTML = `<h1> ${data[0].firstName} ${data[0].lastName} </h1>`;
    authorInfo.innerHTML += `<img src="${data[0].portrait}" width="200"><br>
    <strong>Born:</strong> ${dob} <br>
    <strong>Died:</strong> ${dod} <br>
    <strong>Sex:</strong> ${data[0].sex} <br>
    <strong>Profession:</strong> ${data[0].profession} <br>
    <strong>Country:</strong> ${data[0].country} <br>
    <p>${data[0].biography}</p>`;
}