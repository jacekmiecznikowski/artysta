const files=[
  "S83-32822.jpg",
  "Amelia_Earhart_standing_under_nose_of_her_Lockheed_Model_10-E_Electra,_small.jpg",
  "Sally_Ride,_First_U.S._Woman_in_Space_-_GPN-2004-00019.jpg",
  "Marilyn_Monroe,_Photoplay_1953.jpg",
  "Marie_Curie_c1920.jpg",
  "Audrey_Hepburn_1956.jpg",
  "Abraham_Lincoln_O-77_matte_collodion_print.jpg",
  "Albert_Einstein_Head.jpg",
  "Mae Carol Jemison.jpg",
  "African American man, head-and-shoulders portrait, left profile LCCN99472290.jpg",
  "George Wettling Gottlieb.jpg",
  "Young woman, looking down, head-and-shoulders profile portrait LCCN2004676320.jpg",
  "Julia Margaret Cameron.jpg",
  "(Portrait of Billie Holiday, Downbeat(?), New York, N.Y., ca. June 1946) (LOC) (4843747486).jpg",
  "James Dean ca 1955.jpg",
  "Hedy Lamarr in a 1940 MGM publicity still.jpg",
  "Ella Fitzgerald (Gottlieb 02871).jpg",
  "(Portrait of Louis Armstrong, between 1938 and 1948) (LOC) (5189336741).jpg"
]
// Title, credit, category, approximate yaw/pitch/roll, focus X/Y and square size in source pixels.
const portraits=[
 ['Sally Ride · S83-32822','NASA',1,54,10,14,285,221,328],
 ['Amelia Earhart','Underwood & Underwood',1,0,0,0,485,310,447],
 ['Sally Ride','NASA',1,9,0,2,415,305,521],
 ['Marilyn Monroe','Photoplay',1,-32,12,6,315,344,603],
 ['Maria Skłodowska-Curie','Wikimedia Commons',1,-22,-5,2,364,378,565],
 ['Audrey Hepburn','Bud Fraker / Paramount',1,-23,0,-6,242,171,252],
 ['Abraham Lincoln','Wikimedia Commons',2,-6,0,-3,364,340,630],
 ['Albert Einstein','Orren Jack Turner',2,27,3,7,386,394,744],
 ['Mae Jemison','NASA',1,-3,2,-4,463,224,333],
 ['Portret z 1900 roku','Library of Congress',2,-86,0,3,575,361,447],
 ['George Wettling','William P. Gottlieb',2,-29,-7,4,303,223,399],
 ['Studium profilu','Library of Congress',1,76,-26,15,322,421,346],
 ['Julia Margaret Cameron','Wikimedia Commons',1,-32,-4,-7,410,238,394],
 ['Billie Holiday','William P. Gottlieb / Library of Congress',1,88,4,0,166,294,294],
 ['James Dean','Fotografia prasowa',2,-24,-34,-10,366,447,725],
 ['Hedy Lamarr','MGM',1,-27,-6,-12,248,255,488],
 ['Ella Fitzgerald','William P. Gottlieb',1,-32,15,-9,500,329,507],
 ['Louis Armstrong','Library of Congress',2,-41,18,8,232,243,196]
].map(([title,credit,group,y,p,r,x,cy,size],id)=>({
 id,title,credit,group,pose:[y,p,r],x,cy,size,src:images[id],
 source:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(files[id]),
 rights:id===11?'Brak znanych ograniczeń':'Domena publiczna w USA'
}))
