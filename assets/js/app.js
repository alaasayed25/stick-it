



const apiUrl = 'https://x8ki-letl-twmt.n7.xano.io/api:1X0yhXEN/notes';
const form = document.getElementById('new-note');
const titleInput = document.getElementById('note-title');
const descInput = document.getElementById('note-description');
const errorMsg = document.getElementById('error-msg');
const notesContainer = document.querySelector('main');

document.querySelector('.add').addEventListener('click', () => {
    form.hidden = !form.hidden;
});

function showError(message) {
    errorMsg.textContent = message;
    errorMsg.hidden = false;
}

async function request(url, method = 'GET', body) {
    const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return response.json();
}

async function getAllNotes() {
    try {
        const notes = await request(apiUrl);
        notes.forEach(createNoteBox);
    } catch (error) {
        console.error(error);
        showError("Couldn't load your notes. Refresh the page.");
    }
}

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    errorMsg.hidden = true;
    try {
        const note = await request(apiUrl, 'POST', {
            title: titleInput.value,
            description: descInput.value
        });
        createNoteBox(note);
        form.reset();
        form.hidden = true;
    } catch (error) {
        console.error(error);
        showError("Couldn't save the note. Please try again.");
    }
});

function createNoteBox(note) {
    const box = document.createElement('section');
    box.className = 'note';
    box.innerHTML = `
        <h2></h2>
        <p class="text"></p>
        <input type="text" class="edit-title" aria-label="Title" hidden>
        <textarea class="edit-desc" aria-label="Note" hidden></textarea>
        <button type="button" class="save" hidden>Save</button>
        <button type="button" class="delete" hidden>Delete</button>
        <button type="button" class="plus" aria-label="Edit note">+</button>
        <p class="date"></p>
    `;

    const find = (selector) => box.querySelector(selector);
    const title = find('h2');
    const text = find('.text');
    const editTitle = find('.edit-title');
    const editDesc = find('.edit-desc');


    title.textContent = note.title;
    text.textContent = note.description;
    find('.date').textContent = new Date(note.created_at).toDateString();

    find('.plus').addEventListener('click', () => {
        const editing = editTitle.hidden;
        editTitle.value = title.textContent;
        editDesc.value = text.textContent;
        [editTitle, editDesc, find('.save'), find('.delete')].forEach(el => el.hidden = !editing);
        [title, text].forEach(el => el.hidden = editing);
    });


    find('.save').addEventListener('click', async () => {
        try {
            await request(`${apiUrl}/${note.id}`, 'PATCH', {
                title: editTitle.value,
                description: editDesc.value
            });
            title.textContent = editTitle.value;
            text.textContent = editDesc.value;
            find('.plus').click();
        } catch (error) {
            console.error(error);
            alert("Couldn't update the note. Please try again.");
        }
    });

    find('.delete').addEventListener('click', async () => {
        if (!confirm('Delete this note?')) return;
        try {
            await request(`${apiUrl}/${note.id}`, 'DELETE');
            box.remove();
        } catch (error) {
            console.error(error);
            alert("Couldn't delete the note. Please try again.");
        }
    });

    notesContainer.appendChild(box);
}
getAllNotes();
