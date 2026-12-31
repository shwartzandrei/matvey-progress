const lessons=[
{done:true,topics:['Действия с дробями','Десятичные и отрицательные числа','Модуль числа','Линейные уравнения','Степени и квадратные корни','Квадратные уравнения','Формулы','Графики и координаты']},
{done:true,topics:['Теорема Пифагора','Виды углов, смежные и вертикальные углы','Параллельные прямые и секущая','Виды и свойства треугольников','Высота, медиана и биссектриса','Площадь треугольника','Знакомство с окружностью']},
{done:true,topics:['Линейные уравнения и проверка','Сложение дробей'],practice:['Раскрытие скобок и знаки','Отрицательные числа и модуль','Умножение и сокращение дробей · № 8'],moved:['На 30 декабря · подстановка и линейный график','Дальше · квадратные корни, парабола и гипербола','Позже · неравенства, проценты и вероятность']},
{done:false,missed:true,to:6,topics:['Повторение Пифагора и углов','Четырёхугольники и диагонали','Окружность, круг и квадрат','Трапеция и средняя линия','Подобие треугольников','Геометрические утверждения']},
{done:true,xpBefore:500,awardsThisLesson:[['За занятие',100],['Возвращение · линейные уравнения',100]],topics:['Уравнения','Дроби','Знаки и модуль','Подстановка','Линейная функция']}];
lessons.push({done:false,topics:[...lessons[3].topics]})
lessons.push({done:false,topics:["Две порции","Модуль и знаки","Подстановка и ноль","Три точки","Пересечение прямых","Самостоятельная проверка"]})
const scores = {
"Линейные уравнения": 8,
"Квадраты чисел и простые корни": 7,
"Формулы": 5,
"Действия с дробями": 5,
"Модуль числа": 7,
"Степени и знаки": 5,
"Подстановка вместо x": 5,
"Графики и координаты": 4,
"Десятичные и отрицательные числа": 4,
"Вынесение множителя из-под корня": 2,
"Квадратные уравнения": 2,
"Квадрат разности": 1
};

const geometryGroups = [
 ['Площадь треугольника',7,{'Формула площади по основанию и высоте':7}],
 ['Треугольники',null,{'Равносторонний треугольник':7,'Равнобедренный треугольник':6,'Сумма углов':5,'Неравенство треугольника':2,'Внешний угол':2}],
 ['Углы',null,{'Виды углов':9,'Полный угол':6,'Смежные углы':2,'Вертикальные углы':2}],
 ['Теорема Пифагора',4,{'Нахождение гипотенузы':6,'Нахождение катета':3,'Условия применения':4,'Обратная теорема':1}],
 ['Параллельные прямые',4,{'Накрест лежащие углы':null,'Соответственные углы':null,'Внутренние односторонние углы':null}],
 ['Высота, медиана, биссектриса',null,{'Высота':4,'Медиана':2,'Биссектриса':5}]
]

// Постоянный журнал. Добавлять освоенные темы при первом достижении 8/10.
// Не удалять при снижении баллов. Разделы добавлять после самостоятельной работы.
const rewards={
 topics:['Линейные уравнения'],
 history:{"Линейные уравнения":[8,6,8],"Действия с дробями":[4,5],"Модуль числа":[4,7],"Степени и знаки":[3,5],"Подстановка вместо x":[3,5],"Графики и координаты":[3,4],"Десятичные и отрицательные числа":[3,4]},
 sections:[],
 examPassed:false
}
const sectionNames=['Числа и дроби','Степени и корни','Уравнения','Функции и графики','Неравенства','Проценты и текстовые задачи','Вероятность и статистика','Углы и треугольники','Четырёхугольники и площади','Окружность и круг']
const thresholds=[0,400,1000,1800,2800,4000,5400,7000,9000,11500,14500,18000]
function topicBonuses(history, current, previous){
 const mastered=new Set(previous), recovered=new Set(), perfect=new Set(), pending=new Set()
 for(const topic of new Set([...Object.keys(history),...Object.keys(current)])){
  let reached=false, dropped=false
  for(const score of [...(history[topic]||[]),current[topic]]){
   if(!Number.isFinite(score)||score<1||score>10)continue
   if(score<8){if(reached)dropped=true;continue}
   mastered.add(topic)
   if(dropped)recovered.add(topic)
   if(score===10)perfect.add(topic)
   reached=true
  }
  if(dropped&&!recovered.has(topic))pending.add(topic)
 }
 return {mastered,recovered,perfect,pending}
}
const currentScores={...scores}
for(const [name,manual,items] of geometryGroups){
 const values=Object.values(items).filter(Number.isFinite)
 currentScores[name]=manual??Math.round(values.reduce((a,b)=>a+b,0)/values.length)
}
function experience(events,ledger,current=currentScores){
 const badges=topicBonuses(ledger.history||{},current,ledger.topics)
 let streak=0,series=0,count=0
 for(const event of events){
  if(event.breakStreak)streak=0
  if(!event.done)continue
  count++
  if(++streak===5){series++;streak=0}
 }
 const amounts=[count*100,series*150,badges.mastered.size*200,new Set(ledger.sections.filter(s=>sectionNames.includes(s))).size*500,ledger.examPassed?1000:0,badges.recovered.size*100,badges.perfect.size*150]
 const xp=amounts.reduce((sum,v)=>sum+v,0)
 const level=thresholds.filter(t=>t<=xp).length
 return {xp,level,amounts,streak,badges}
}
const earnedXP=experience(lessons,rewards)
