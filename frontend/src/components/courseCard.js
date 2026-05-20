export function createCourseCard(course) {
  const card = document.createElement('a');
  card.className = 'classroom-card';
  card.href = `#course?id=${course.id}`;

  card.innerHTML = `
    <div class="classroom-card__header" style="background-color: ${course.color}">
      <span class="classroom-card__initials">${course.name.split(' ').map(w => w[0]).slice(0, 2).join('')}</span>
    </div>
    <div class="classroom-card__body">
      <h3 class="classroom-card__title">${course.name}</h3>
      <p class="classroom-card__instructor">${course.instructor}</p>
      <p class="classroom-card__meta">${course.moduleCount} módulos · ${course.lessonCount} lecciones</p>
    </div>
  `;

  return card;
}
