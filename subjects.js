const credits={
 "0": [
  "Thumbs Up.JPG",
  "faceofwiki",
  "CC0"
 ],
 "4": [
  "Index finger front.JPG",
  "Pogrebnoj-Alexandroff",
  "CC BY-SA 3.0"
 ],
 "5": [
  "OK Hand Gesture.jpg",
  "faceofwiki",
  "CC0"
 ],
 "9": [
  "LSQ y.jpg",
  "Dcbelanger (przypisanie)",
  "Domena publiczna"
 ],
 "11": [
  "V@InForward.jpg",
  "Mario Carneiro",
  "CC BY-SA 3.0"
 ],
 "12": [
  "Redfox2.jpg",
  "Jim Thiele",
  "Domena publiczna"
 ],
 "13": [
  "Wolf laying down.png",
  "Gary Kramer",
  "Domena publiczna"
 ],
 "15": [
  "Bobcat at laguna atascosa national wildlife refuge.jpg",
  "Steve Hillebrand / USFWS",
  "Domena publiczna"
 ],
 "17": [
  "Mule Deer (6550982535).jpg",
  "Arches National Park",
  "CC BY 2.0"
 ],
 "18": [
  "A coyote rests on ice on the Lamar River (1) (52564282558).jpg",
  "Yellowstone National Park",
  "Domena publiczna"
 ],
 "19": [
  "Rocky Mountain Elk are an elusive resident of Wind Cave National Park. Preferring the forested habitat of the park by day, they (a7171f75-155d-4519-3e41-fe3470e9cafa).jpg",
  "NPS",
  "Domena publiczna"
 ],
 "21": [
  "A brown rabbit standing in the grass in the shade. (0ca069e4-21e4-4c7a-af51-1cd640895800).JPG",
  "NPS",
  "Domena publiczna"
 ],
 "22": [
  "Eastern gray squirrel (Sciurus carolinensis) (59b67528-62ab-460f-a95b-e473868ab4cd).JPG",
  "NPS",
  "Domena publiczna"
 ],
 "24": [
  "Sprinting to the end 140325-A-UQ901-104.jpg",
  "Timothy Koster",
  "Domena publiczna"
 ],
 "25": [
  "Elizabeth Hughes, full-length portrait, standing, facing front LCCN98507201.jpg",
  "George Grantham Bain Collection",
  "Brak znanych ograniczeń"
 ],
 "26": [
  "Full-length portrait of man, seated, facing front LCCN99615640.jpg",
  "Library of Congress",
  "Brak znanych ograniczeń"
 ],
 "27": [
  "US Navy 111005-N-UN197-008 Lt. Cmdr. Elizabeth Raphael, assigned to Public Health Services, center, is the first female to cross the finish line.jpg",
  "Nikki Smith",
  "Domena publiczna"
 ],
 "29": [
  "Alfresco Ballet 9.jpg",
  "AlfrescoBallet",
  "CC0"
 ],
 "31": [
  "Unidentified Soldier.jpg",
  "Autor nieznany",
  "Domena publiczna"
 ],
 "34": [
  "Susan B. Anthony, full-length portrait, seated, facing left LCCN97500105.jpg",
  "Library of Congress",
  "Domena publiczna"
 ],
 "35": [
  "Grandjete.jpg",
  "Jeff Medaugh",
  "CC BY-SA 2.0"
 ],
 "36": [
  "Open Palm of the Left Hand, Fingers.jpg",
  "Eyefive45",
  "CC BY-SA 4.0"
 ],
 "37": [
  "Clenched fist.jpg",
  "Tomas Gunnarsson / Wikimedia Sverige",
  "CC BY-SA 4.0"
 ],
 "38": [
  "Hand Image.jpg",
  "Adams890",
  "CC BY-SA 4.0"
 ],
 "41": [
  "Gebaar-Bugia-1.JPG",
  "Milliped",
  "CC BY-SA 4.0"
 ],
 "44": [
  "Felis catus sitting in a pit digged by himself.jpg",
  "Eugenius Citrullus",
  "CC BY-SA 4.0"
 ],
 "45": [
  "Side view of a horse (AM 86830-2).jpg",
  "Auckland Museum",
  "CC BY 4.0"
 ],
 "46": [
  "Dog Lying down.jpg",
  "Akashpandey91",
  "CC0"
 ]
}
const modes=['Portrety','Sylwetki','Głowy zwierząt','Zwierzęta','Dłonie']
const presetNames=[[],['Stanie','Siad','Bieg','Balet','Skok'],[],['Stoi','Siedzi','Leży','Idzie'],['Otwarta','Pięść','Wskazanie','V','Kciuk','OK','Telefon','Skrzyżowane','Rozluźniona','Trzy','Rogi']]
const gestures=[
 [0,0,0,0,0],[79,95,95,95,95],[78,0,95,95,95],[79,0,0,96,96],
 [0,98,98,98,98],[53,63,8,7,9],[0,95,95,95,0],[64,14,14,95,95],
 [24,22,28,33,40],[70,0,0,0,98],[75,0,96,96,0]
]
// mode, photo, title, approximate yaw, preset, square crop, roll, thumb side
const studies=[
 [1,24,'Sprint',65,2,300,330,627],[1,25,'Elizabeth Hughes',-70,0,302,375,500],
 [1,26,'Portret siedzący',0,1,245,385,0],[1,27,'Finisz',-10,2,388,295,409],
 [1,29,'Balet w plenerze',84,3,452,262,510],[1,31,'Żołnierz',-5,0,232,400,0],
 [1,34,'Susan B. Anthony',-85,1,320,399,605],[1,35,'Grand jeté',85,4,392,300,0],
 [2,12,'Lis',80,0,548,217,223],[2,13,'Wilk',-8,0,404,321,639],
 [2,15,'Ryś rudy',18,0,401,232,399],[2,17,'Mulak',-84,0,370,296,420],
 [2,18,'Kojot',0,0,417,252,159],[2,46,'Pies',-33,0,231,402,242],
 [2,45,'Koń',82,0,553,145,185],[2,44,'Kot',-68,0,285,112,144],
 [3,12,'Lis',90,0,407,321,600],[3,18,'Kojot',60,2,374,284,390],
 [3,19,'Wapiti',-81,3,395,269,478],[3,21,'Królik',72,1,405,232,178],
 [3,22,'Wiewiórka',-55,1,365,364,230],[3,44,'Kot',-90,1,406,210,0],
 [3,45,'Koń',90,0,400,300,0],[3,46,'Pies',-24,2,296,367,470],
 [4,0,'Kciuk w górę',65,4,318,441,209,0,-1],[4,4,'Palec wskazujący',78,2,391,241,0,90,1],
 [4,5,'OK',0,5,342,201,304,0,-1],[4,9,'Telefon',0,6,391,407,667,0,1],
 [4,11,'Znak zwycięstwa',0,3,410,387,771,0,1],[4,36,'Otwarta dłoń',0,0,386,300,599,45,-1],
 [4,37,'Pięść',38,1,422,286,515,90,-1],[4,38,'Rozstawione palce',0,0,444,278,413,12,1],
 [4,41,'Skrzyżowane palce',-55,7,399,205,486,-90,-1]
].map(([mode,key,title,yaw,preset,x,cy,size,roll=0,side=1])=>{
 const [file,credit,rights]=credits[key]
 return {mode,id:'study-'+mode+'-'+key,title,credit,rights,src:photos[key],preset,x,cy,size,side,
  pose:[yaw,0,roll],source:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file)}
})
// Hand-assigned visual study labels, never inferred from personal photos.
const expressions=['neutralna','uśmiech','otwarte usta']
const moods=[2,1,1,2,0,1,0,0,1,0,0,0,0,0,0,0,1,2]
for(const p of portraits){
 p.expression=expressions[moods[p.id]]
 p.color=[0,2,3,8].includes(p.id)?'kolor':'monochromatyczne'
}
const library=[...portraits,...studies]
const strength=[2,1,1,2,0,1,0,0,2,0,0,0,0,1,1,0,2,2]
for(const p of portraits)p.intensity=['Subtelna','Umiarkowana','Wyrazista'][strength[p.id]]
