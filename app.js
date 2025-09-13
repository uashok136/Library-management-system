// Simple multi-page app script for Library Management using localStorage
(function(){
    // Helpers
    const read = (k, fallback) => {
      try { return JSON.parse(localStorage.getItem(k)) || fallback; } catch(e){return fallback}
    }
    const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);
  
    // Initialize storage
    const booksKey = 'lms_books';
    const membersKey = 'lms_members';
    const issuesKey = 'lms_issues';
    if(!localStorage.getItem(booksKey)) write(booksKey, []);
    if(!localStorage.getItem(membersKey)) write(membersKey, []);
    if(!localStorage.getItem(issuesKey)) write(issuesKey, []);
  
    // Theme
    function applyThemeToggle(buttonIds){
      buttonIds.forEach(id=>{
        const btn = document.getElementById(id);
        if(!btn) return;
        btn.addEventListener('click', ()=>{
          const cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
          document.documentElement.setAttribute('data-theme', cur === 'dark' ? 'light' : 'dark');
        });
      });
    }
    applyThemeToggle(['theme-toggle','theme-toggle-2','theme-toggle-3','theme-toggle-4']);
  
    // Update stats on home
    function updateStats(){
      const books = read(booksKey,[]);
      const members = read(membersKey,[]);
      const issues = read(issuesKey,[]);
      const b = document.getElementById('stat-books');
      const m = document.getElementById('stat-members');
      const i = document.getElementById('stat-issues');
      if(b) b.querySelector('.stat-num').textContent = books.length;
      if(m) m.querySelector('.stat-num').textContent = members.length;
      if(i) i.querySelector('.stat-num').textContent = issues.length;
    }
    updateStats();
  
    // Global search (index)
    const gsearch = document.getElementById('search-global');
    if(gsearch){
      gsearch.addEventListener('input', (e)=>{
        const q = e.target.value.toLowerCase();
        const books = read(booksKey,[]);
        const res = books.filter(x=> (x.title||'').toLowerCase().includes(q) || (x.author||'').toLowerCase().includes(q));
        const list = document.getElementById('books-list');
        if(list){
          list.innerHTML = res.map(b=>`<div class="row"><div class="col"><strong>${b.title}</strong><div class="muted">${b.author} — Qty: ${b.qty}</div></div></div>`).join('');
        }
      });
    }
  
    // Books page logic
    if(document.body.id === 'books'){
      const form = document.getElementById('book-form');
      const listEl = document.getElementById('books-list');
      const clearBtn = document.getElementById('book-clear');
      const titleEl = document.getElementById('book-title');
      const authorEl = document.getElementById('book-author');
      const isbnEl = document.getElementById('book-isbn');
      const qtyEl = document.getElementById('book-qty');
      const hidEl = document.getElementById('book-id');
      const searchEl = document.getElementById('search-books');
  
      function render(){
        const books = read(booksKey,[]);
        if(!listEl) return;
        if(books.length===0){ listEl.innerHTML = '<div class="muted">No books yet. Add one above.</div>'; return}
        listEl.innerHTML = books.map(b=>`
          <div class="row" data-id="${b.id}">
            <div class="col"><strong>${b.title}</strong><div class="muted">${b.author} — ISBN: ${b.isbn||'N/A'}</div></div>
            <div style="width:140px;text-align:right">
              <button class="btn small" data-action="edit">Edit</button>
              <button class="btn ghost small" data-action="delete">Delete</button>
            </div>
          </div>
        `).join('');
      }
  
      function resetForm(){
        hidEl.value=''; titleEl.value=''; authorEl.value=''; isbnEl.value=''; qtyEl.value=1;
        document.getElementById('form-title').textContent = 'Add New Book';
      }
  
      form.addEventListener('submit', (e)=>{
        e.preventDefault();
        const books = read(booksKey,[]);
        if(hidEl.value){
          // edit
          const id = hidEl.value;
          const idx = books.findIndex(b=>b.id===id);
          if(idx>-1){
            books[idx].title = titleEl.value;
            books[idx].author = authorEl.value;
            books[idx].isbn = isbnEl.value;
            books[idx].qty = Number(qtyEl.value);
          }
        } else {
          books.push({id: uid(), title: titleEl.value, author: authorEl.value, isbn: isbnEl.value, qty: Number(qtyEl.value)});
        }
        write(booksKey, books);
        resetForm();
        render();
        updateStats();
      });
  
      clearBtn.addEventListener('click', resetForm);
  
      listEl.addEventListener('click', (e)=>{
        const action = e.target.getAttribute('data-action');
        const row = e.target.closest('.row');
        if(!row) return;
        const id = row.getAttribute('data-id');
        let books = read(booksKey,[]);
        if(action === 'delete'){
          books = books.filter(b=>b.id !== id);
          write(booksKey, books);
          render(); updateStats();
        } else if(action === 'edit'){
          const book = books.find(b=>b.id===id);
          if(!book) return;
          hidEl.value = book.id;
          titleEl.value = book.title;
          authorEl.value = book.author;
          isbnEl.value = book.isbn;
          qtyEl.value = book.qty || 1;
          document.getElementById('form-title').textContent = 'Edit Book';
        }
      });
  
      searchEl.addEventListener('input', (e)=>{
        const q = e.target.value.toLowerCase();
        const books = read(booksKey,[]);
        const filtered = books.filter(b=> b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
        listEl.innerHTML = filtered.map(b=>`<div class="row" data-id="${b.id}"><div class="col"><strong>${b.title}</strong><div class="muted">${b.author} — ISBN: ${b.isbn||'N/A'}</div></div><div style="width:140px;text-align:right"><button class="btn small" data-action="edit">Edit</button><button class="btn ghost small" data-action="delete">Delete</button></div></div>`).join('') || '<div class="muted">No matches</div>';
      });
  
      render();
    }
  
    // Members page
    if(document.body.id === 'members'){
      const form = document.getElementById('member-form');
      const listEl = document.getElementById('members-list');
      const clearBtn = document.getElementById('member-clear');
      const nameEl = document.getElementById('member-name');
      const emailEl = document.getElementById('member-email');
      const phoneEl = document.getElementById('member-phone');
      const hidEl = document.getElementById('member-id');
      const searchEl = document.getElementById('search-members');
  
      function render(){
        const members = read(membersKey,[]);
        if(!listEl) return;
        if(members.length===0){ listEl.innerHTML = '<div class="muted">No members yet.</div>'; return}
        listEl.innerHTML = members.map(m=>`
          <div class="row" data-id="${m.id}">
            <div class="col"><strong>${m.name}</strong><div class="muted">${m.email||''} ${m.phone?('— '+m.phone):''}</div></div>
            <div style="width:140px;text-align:right">
              <button class="btn small" data-action="edit">Edit</button>
              <button class="btn ghost small" data-action="delete">Delete</button>
            </div>
          </div>
        `).join('');
      }
  
      function resetForm(){
        hidEl.value=''; nameEl.value=''; emailEl.value=''; phoneEl.value='';
        document.getElementById('mform-title').textContent = 'Add Member';
      }
  
      form.addEventListener('submit', (e)=>{
        e.preventDefault();
        const members = read(membersKey,[]);
        if(hidEl.value){
          const id = hidEl.value;
          const idx = members.findIndex(m=>m.id===id);
          if(idx>-1){
            members[idx].name = nameEl.value;
            members[idx].email = emailEl.value;
            members[idx].phone = phoneEl.value;
          }
        } else {
          members.push({id: uid(), name: nameEl.value, email: emailEl.value, phone: phoneEl.value});
        }
        write(membersKey, members);
        resetForm();
        render();
        updateStats();
      });
  
      clearBtn.addEventListener('click', resetForm);
  
      listEl.addEventListener('click', (e)=>{
        const action = e.target.getAttribute('data-action');
        const row = e.target.closest('.row');
        if(!row) return;
        const id = row.getAttribute('data-id');
        let members = read(membersKey,[]);
        if(action === 'delete'){
          members = members.filter(b=>b.id !== id);
          write(membersKey, members);
          render(); updateStats();
        } else if(action === 'edit'){
          const mem = members.find(b=>b.id===id);
          if(!mem) return;
          hidEl.value = mem.id;
          nameEl.value = mem.name;
          emailEl.value = mem.email;
          phoneEl.value = mem.phone;
          document.getElementById('mform-title').textContent = 'Edit Member';
        }
      });
  
      searchEl.addEventListener('input', (e)=>{
        const q = e.target.value.toLowerCase();
        const members = read(membersKey,[]);
        const filtered = members.filter(m=> m.name.toLowerCase().includes(q) || (m.email||'').toLowerCase().includes(q));
        listEl.innerHTML = filtered.map(m=>`<div class="row" data-id="${m.id}"><div class="col"><strong>${m.name}</strong><div class="muted">${m.email||''} ${m.phone?('— '+m.phone):''}</div></div><div style="width:140px;text-align:right"><button class="btn small" data-action="edit">Edit</button><button class="btn ghost small" data-action="delete">Delete</button></div></div>`).join('') || '<div class="muted">No matches</div>';
      });
  
      render();
    }
  
    // Issue page
    if(document.body.id === 'issue'){
      const form = document.getElementById('issue-form');
      const memberSelect = document.getElementById('issue-member');
      const bookSelect = document.getElementById('issue-book');
      const issuesList = document.getElementById('issues-list');
      const issueDate = document.getElementById('issue-date');
      const dueDate = document.getElementById('due-date');
  
      function populateSelectors(){
        const members = read(membersKey,[]);
        const books = read(booksKey,[]);
        memberSelect.innerHTML = members.map(m=>`<option value="${m.id}">${m.name}</option>`).join('') || '<option value="">No members</option>';
        bookSelect.innerHTML = books.map(b=>`<option value="${b.id}">${b.title} (${b.qty||1})</option>`).join('') || '<option value="">No books</option>';
      }
  
      function renderIssues(){
        const issues = read(issuesKey,[]);
        if(!issuesList) return;
        if(issues.length===0){ issuesList.innerHTML = '<div class="muted">No issued books.</div>'; return}
        const members = read(membersKey,[]);
        const books = read(booksKey,[]);
        issuesList.innerHTML = issues.map(it=>{
          const m = members.find(x=>x.id===it.memberId);
          const b = books.find(x=>x.id===it.bookId);
          return `<div class="row" data-id="${it.id}">
            <div class="col"><strong>${b?b.title:'[deleted book]'}</strong><div class="muted">to ${m?m.name:'[deleted member]'} — Issued ${it.issueDate} — Due ${it.dueDate} ${it.returned?('(Returned)'):''}</div></div>
            <div style="width:160px;text-align:right">
              ${it.returned? '': '<button class="btn small" data-action="return">Return</button>'}
              <button class="btn ghost small" data-action="delete">Delete</button>
            </div>
          </div>`;
        }).join('');
      }
  
      form.addEventListener('submit', (e)=>{
        e.preventDefault();
        const memberId = memberSelect.value;
        const bookId = bookSelect.value;
        if(!memberId || !bookId){ alert('Select member and book'); return }
        const books = read(booksKey,[]);
        const book = books.find(b=>b.id===bookId);
        if(!book || (book.qty||0) < 1){ alert('Book not available'); return }
        const issues = read(issuesKey,[]);
        const newIssue = {id: uid(), memberId, bookId, issueDate: issueDate.value, dueDate: dueDate.value, returned:false};
        issues.push(newIssue);
        write(issuesKey, issues);
        // decrement qty
        book.qty = (book.qty||1) - 1;
        write(booksKey, books);
        populateSelectors();
        renderIssues();
        updateStats();
      });
  
      issuesList.addEventListener('click', (e)=>{
        const action = e.target.getAttribute('data-action');
        const row = e.target.closest('.row');
        if(!row) return;
        const id = row.getAttribute('data-id');
        let issues = read(issuesKey,[]);
        const issue = issues.find(i=>i.id===id);
        if(action === 'delete'){
          issues = issues.filter(i=>i.id !== id);
          write(issuesKey, issues);
          renderIssues(); updateStats();
        } else if(action === 'return' && issue){
          issue.returned = true;
          // increment book qty
          const books = read(booksKey,[]);
          const book = books.find(b=>b.id===issue.bookId);
          if(book) { book.qty = (book.qty||0) + 1; write(booksKey, books); }
          write(issuesKey, issues);
          renderIssues(); populateSelectors(); updateStats();
        }
      });
  
      populateSelectors();
      renderIssues();
    }
  
    // Ensure stats update when storage changes in other tabs
    window.addEventListener('storage', updateStats);
  })();
  