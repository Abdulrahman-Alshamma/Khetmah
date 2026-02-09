        // --- إدارة البيانات ---
        const STORAGE_KEY = 'khetmah_app_v1';
        
        // بنية البيانات: مصفوفة من الكائنات
        // { id: number, name: string, juz: [boolean, boolean, ... (30)] }
        let khetmahs = [];

        function loadData() {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                khetmahs = JSON.parse(stored);
            } else {
                // إنشاء ختمة أولى افتراضية إذا لم تكن هناك بيانات
                khetmahs = [{
                    id: Date.now(),
                    name: 'الختمة الأولى',
                    juz: Array(30).fill(false)
                }];
                saveData();
            }
        }

        function saveData() {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(khetmahs));
        }

        // --- واجهة المستخدم ---

        const introScreen = document.getElementById('intro-screen');
        const mainApp = document.getElementById('main-app');
        const khetmahList = document.getElementById('khetmah-list');
        const detailView = document.getElementById('detail-view');
        const detailTitle = document.getElementById('detail-title');
        const juzList = document.getElementById('juz-list');
        const completionMsg = document.getElementById('completion-msg');

        let currentKhetmahId = null;

        // تهيئة التطبيق
        window.onload = function() {
            loadData();
            
            // محاكاة تحميل البداية
            setTimeout(() => {
                introScreen.style.opacity = '0';
                setTimeout(() => {
                    introScreen.style.display = 'none';
                    mainApp.style.display = 'block';
                    // تأخير بسيط لظهور المحتوى
                    setTimeout(() => {
                        mainApp.style.opacity = '1';
                        renderKhetmahs();
                    }, 50);
                }, 800);
            }, 2500);
        };

        // عرض قائمة الختمات
        function renderKhetmahs() {
            khetmahList.innerHTML = '';
            
            khetmahs.forEach((khetmah, index) => {
                const completedCount = khetmah.juz.filter(Boolean).length;
                const progressPercent = (completedCount / 30) * 100;
                const isCompleted = completedCount === 30;

                const card = document.createElement('div');
                card.className = `khetmah-card ${isCompleted ? 'is-completed' : ''}`;
                card.onclick = () => openDetailView(khetmah.id);

                card.innerHTML = `
                    <div class="completed-badge">مكتملة ✓</div>
                    <div class="card-header">
                        <span class="card-title">${khetmah.name}</span>
                        <span class="card-icon">📖</span>
                    </div>
                    <div class="progress-container">
                        <div class="progress-bar" style="width: ${progressPercent}%"></div>
                    </div>
                    <div class="card-stats">
                        <span>التقدم: ${Math.round(progressPercent)}%</span>
                        <span>${completedCount} / 30 جزء</span>
                    </div>
                `;

                khetmahList.appendChild(card);
            });
        }

        // إضافة ختمة جديدة
        function addNewKhetmah() {
            const newId = Date.now();
            const nextNumber = khetmahs.length + 1;
            
            // تسمية ذكية للأرقام العربية
            const arabicNumbers = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة'];
            let nameSuffix = arabicNumbers[nextNumber - 1] || nextNumber;
            
            const newKhetmah = {
                id: newId,
                name: `الختمة ${nameSuffix}`,
                juz: Array(30).fill(false)
            };

            khetmahs.push(newKhetmah);
            saveData();
            renderKhetmahs();
            
            // تمرير للأسفل لرؤية العنصر الجديد
            setTimeout(() => {
                window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
            }, 100);
        }

        // فتح شاشة التفاصيل
        function openDetailView(id) {
            currentKhetmahId = id;
            const khetmah = khetmahs.find(k => k.id === id);
            
            if (!khetmah) return;

            detailTitle.textContent = khetmah.name;
            renderJuz(khetmah);
            
            detailView.style.display = 'block';
            document.body.style.overflow = 'hidden'; // منع التمرير في الخلفية
        }

        // إغلاق شاشة التفاصيل
        function closeDetailView() {
            detailView.style.display = 'none';
            document.body.style.overflow = 'auto';
            currentKhetmahId = null;
            renderKhetmahs(); // تحديث القائمة الرئيسية لعرض التقدم الجديد
        }

        // عرض الأجزاء (Juz)
        function renderJuz(khetmah) {
            juzList.innerHTML = '';
            
            // التحقق من الإكمال
            const isCompleted = khetmah.juz.every(Boolean);
            completionMsg.style.display = isCompleted ? 'block' : 'none';

            for (let i = 0; i < 30; i++) {
                const isChecked = khetmah.juz[i];
                const juzCard = document.createElement('div');
                juzCard.className = `juz-card ${isChecked ? 'checked' : ''}`;
                juzCard.onclick = () => toggleJuz(i);

                juzCard.innerHTML = `
                    <div class="check-icon">✓</div>
                    <div class="juz-number">${i + 1}</div>
                    <div class="juz-label">الجزء</div>
                `;

                juzList.appendChild(juzCard);
            }
        }

        // تبديل حالة الجزء
        function toggleJuz(index) {
            const khetmahIndex = khetmahs.findIndex(k => k.id === currentKhetmahId);
            if (khetmahIndex === -1) return;

            // عكس الحالة
            khetmahs[khetmahIndex].juz[index] = !khetmahs[khetmahIndex].juz[index];
            
            saveData();
            renderJuz(khetmahs[khetmahIndex]); // إعادة رسم الأجزاء لتحديث الشكل
        }