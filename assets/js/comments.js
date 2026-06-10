const cl = console.log;

const BASE_URL = 'https://jsonplaceholder.typicode.com';
const COMMENT_URL = `${BASE_URL}/comments`;

const commentForm = document.getElementById('commentForm');
const addCommentBtn = document.getElementById('addComment');
const updateCommentBtn = document.getElementById('updateComment');

const nameControl = document.getElementById('name');
const emailControl = document.getElementById('email');
const commentControl = document.getElementById('comment');
const userIdControl = document.getElementById('userId');
const spinner = document.getElementById('spinner');

let commentArr = [];

function snackbar(msg, icon) {
Swal.fire({
title: msg,
icon: icon,
timer: 2000,
showConfirmButton: false
});
}

function createCommentCards(arr) {
const commentContainer = document.getElementById('commentContainer');

let result = '';

arr.forEach(comment => {
     result += ` 
     <div class="col-md-3 mb-3" id="${comment.id}"> 
     <div class="card h-100"> <div class="card-header">
      <h6>${comment.email}</h6>
       </div> 
       <div class="card-body">
        <h5>${comment.name}</h5> 
        <p>${comment.body}</p>
         </div> 
         <div class="card-footer d-flex justify-content-between"> 
         <button onclick="onEdit(this)"
         class="btn btn-sm btn-outline-primary"> Edit </button> 
         <button onclick="onRemove(this)"
          class="btn btn-sm btn-outline-danger"> Remove </button>
           </div>
            </div>
             </div>`;
             }); 
             
             commentContainer.innerHTML = result;
            }

            function fetchComments() {

spinner.classList.remove('d-none');

let xhr = new XMLHttpRequest();

xhr.open('GET', COMMENT_URL);

xhr.send();

xhr.onload = function () {

    spinner.classList.add('d-none');

    if (xhr.status >= 200 && xhr.status < 300) {

         let data = JSON.parse(xhr.responseText);

        commentArr = data;

        createCommentCards(data.reverse());

    } else {
        snackbar('Failed To Fetch Comments', 'error');
    }
};

}

fetchComments();

function onCommentSubmit(e) {

e.preventDefault();

let COMMENT_OBJ = {
    name: nameControl.value,
    email: emailControl.value,
    body: commentControl.value,
    postId: userIdControl.value
};

spinner.classList.remove('d-none');

let xhr = new XMLHttpRequest();

xhr.open('POST', COMMENT_URL);

xhr.setRequestHeader( 'Content-Type', 'application/json; charset=UTF-8' );

xhr.send(JSON.stringify(COMMENT_OBJ)); 

xhr.onload = function () { 
    spinner.classList.add('d-none'); 
    if (xhr.status >= 200 && xhr.status < 300) {

         let res = JSON.parse(xhr.responseText);

         commentForm.reset();
          let commentContainer = document.getElementById('commentContainer'); 
          let col = document.createElement('div'); 
          col.className = 'col-md-3 mb-3'; 
          col.id = res.id;
          col.innerHTML = ` <div class="card h-100"> <div class="card-header"> 
          <h6>${COMMENT_OBJ.email}</h6> 
          </div>

          <div class="card-body">
           <h5>${COMMENT_OBJ.name}</h5> 
           <p>${COMMENT_OBJ.body}</p>
            </div>
             <div class="card-footer d-flex justify-content-between">
             <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary"> Edit </button> 
             <button onclick="onRemove(this)" class="btn btn-sm btn-outline-danger"> Remove </button>
             </div>
        </div>`;

        commentContainer.prepend(col);

        snackbar('Comment Added Successfully', 'success');

    } else {

        snackbar('Failed To Add Comment', 'error');
    }
};

}

function onEdit(ele) {

let editId = ele.closest('.col-md-3').id;

localStorage.setItem('EDIT_ID', editId);

let editObj = commentArr.find(
    comment => comment.id == editId
);

if (editObj) {

    nameControl.value = editObj.name;
    emailControl.value = editObj.email;
    commentControl.value = editObj.body;

    addCommentBtn.classList.add('d-none');
    updateCommentBtn.classList.remove('d-none');
}

}

function onCommentUpdate() {

let updateId = localStorage.getItem('EDIT_ID');

let updateUrl = `${COMMENT_URL}/${updateId}`;

let updatedObj = {
    id: updateId,
    name: nameControl.value,
    email: emailControl.value,
    body: commentControl.value,
    postId: userIdControl.value 
}; 
spinner.classList.remove('d-none'); 

let xhr = new XMLHttpRequest(); 

xhr.open('PATCH', updateUrl); 

xhr.setRequestHeader( 'Content-Type','application/json; charset=UTF-8' );

xhr.send(JSON.stringify(updatedObj)); 

xhr.onload = function () {
     spinner.classList.add('d-none'); 
     if (xhr.status >= 200 && xhr.status < 300) 
        {
             let col = document.getElementById(updateId); 
             col.querySelector('.card-header h6') .innerText = updatedObj.email;
             col.querySelector('.card-body h5') .innerText = updatedObj.name; 
             col.querySelector('.card-body p') .innerText = updatedObj.body; 
             commentForm.reset(); addCommentBtn.classList.remove('d-none');
             updateCommentBtn.classList.add('d-none'); 
             localStorage.removeItem('EDIT_ID'); 
             snackbar('Comment Updated Successfully', 'success');

              } else {

        snackbar('Failed To Update Comment', 'error');
    }
};

}

function onRemove(ele) {

let removeId = ele.closest('.col-md-3').id;

Swal.fire({
    title: 'Are you sure?',
    text: 'You want to delete this comment!',
    icon: 'warning',
    showCancelButton: true,
     confirmButtonText: 'Yes, Delete It!'
     })
     .then(result => {
         if (result.isConfirmed) { 
            spinner.classList.remove('d-none');
             let xhr = new XMLHttpRequest(); 
             xhr.open('DELETE', `${COMMENT_URL}/${removeId}`); 
             xhr.send();

             xhr.onload = function () {
                 spinner.classList.add('d-none'); 
                 if (xhr.status >= 200 && xhr.status < 300) { 
                    ele.closest('.col-md-3').remove(); 
                    snackbar( 'Comment Deleted Successfully', 'success' );
                 } else {
                    snackbar(
                    'Failed To Delete Comment',
                    'error'
                );
            }
        };
    }
});

}

commentForm.addEventListener('submit',onCommentSubmit);
updateCommentBtn.addEventListener('click',onCommentUpdate);