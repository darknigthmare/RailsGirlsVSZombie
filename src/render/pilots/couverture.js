// Écrit par tools/data/couverture.mjs : coupe | points couverts au niveau Glamour | Ecchi | Ecchi accentué. Un niveau absent est pareil au précédent. Après « # » : rang, dans HEART, des points serrés du buste et de l'entrejambe. Ne pas modifier à la main.
export const COVERAGE = `
bandes h=0.009 n=2 p=0.6 y=1.02|AAPAQAAAAAAA
bandes h=0.01 n=4 off=0.0065 y=1.03|AAAA8AAAAAAA
bandes h=0.014 n=1 off=0.018 y=0.99|AA8AAAAAAAAA
bas|AAAAAAAA____
bas couture|AAAAAAAA____
bas lisse|AAAAAAAA____
bas lisse noeuds y=0.66|AAAAAAAA44__
bas lisse y=0.36|AAAAAAAAAA44
bas lisse y=0.38|AAAAAAAAAA44
bas lisse y=0.42|AAAAAAAAAA__
bas lisse y=0.5|AAAAAAAAAA__
bas lisse y=0.6|AAAAAAAAAA__
bas lisse y=0.62|AAAAAAAA44__
bas lisse y=0.68|AAAAAAAA44__
bas lisse y=0.7|AAAAAAAA44__
bas lisse y=0.72|AAAAAAAA44__
bas noeuds|AAAAAAAA____
bas nus|AAAAAAAA44__
bas nus y=0.45|AAAAAAAAAA__
bas nus y=0.6|AAAAAAAAAA__
bas nus y=0.7|AAAAAAAA44__
bas nus y=0.72|AAAAAAAA44__
bas nus y=0.73|AAAAAAAA44__
bas nus y=0.79|AAAAAAAA____
bas resille|AAAAAAAA____
bas resille y=0.75|AAAAAAAA____
bas resille y=0.76|AAAAAAAA____
bas y=0.68|AAAAAAAA44__
bas y=0.7|AAAAAAAA44__
bas y=0.72|AAAAAAAA44__
bas y=0.73|AAAAAAAA44__
bas y=0.74|AAAAAAAA44__
body anneau c=0.7 d=1.265 neck=coeur ventre|_w-Z_w_XAAAA|_w-Z_w_XAAAA|-Q-Z_w_XAAAA#1,1,2
body baleines busc d=1.268 neck=coeur|_w___w_XAAAA|_w___w_XAAAA|-Q___w_XAAAA#1
body baleines c=0.6 d=1.262 neck=coeur|_w___w_XAAAA|-Q___w_XAAAA#1,1,3
body baleines c=0.7 d=1.18 neck=plongeant|-Z_____XAAAA#4,5,6
body baleines c=0.7 dos neck=goutte qs=7 queue|_2__-Z_XAAAA#1
body baleines c=0.7 losange m=0.06 neck=montant|_______XAAAA#1
body baleines c=0.75 d=1.262 neck=coeur queue|_w___w_XAAAA|-Q___w_XAAAA#1,1,3
body baleines c=0.8 d=1.18 neck=plongeant|-Z_____XAAAA#4,5,6
body baleines c=0.8 d=1.22 neck=v qs=0 queue|_5_____XAAAA#1
body baleines c=0.85 d=1.2 lacet neck=v queue|-Z_____XAAAA#1,7,8
body bretelles c=0.55 d=1.29 neck=droit queue|_w___w_XAAAA#1
body c=0.35 m=0.5 neck=montant|________AAAA|_______fAAAA|_______XAAAA#1
body c=0.4 d=1.23 neck=v|_5______AAAA|_5_____XAAAA#1
body c=0.45 dos neck=licou panneaux|_2__-Z__AAAA|_2__-Z_XAAAA#1
body c=0.5 d=1.26 dos neck=licou|_w__-Z_fAAAA|_w__-Z_XAAAA#1
body c=0.5 d=1.33 neck=bateau ventre|_w-Z_w_fAAAA|_w-Z_w_XAAAA#1
body c=0.5 lacet m=0.5 neck=montant|_______fAAAA|_______XAAAA#1
body c=0.55 dos m=0.05 neck=montant panneaux|____-Z_XAAAA#1
body c=0.6 cotes d=1.33 m=0.06 neck=bateau|_wZv_w_XAAAA#1
body c=0.6 d=1.24 neck=v|_5_____XAAAA#1
body c=0.6 d=1.25 neck=v zip|_5_____XAAAA#1
body c=0.6 d=1.268 hanches neck=coeur queue|_w__bw_XAAAA|_w__bw_XAAAA|-Q__bw_XAAAA#1
body c=0.6 d=1.268 losange neck=coeur|_w___w_XAAAA|_w___w_XAAAA|-Q___w_XAAAA#1
body c=0.6 d=1.27 lacet neck=coeur queue|_w___w_XAAAA|_w___w_XAAAA|-Q___w_XAAAA#1
body c=0.6 d=1.27 neck=coeur qs=1 queue zip|_w___w_XAAAA|_w___w_XAAAA|-Q___w_XAAAA#1
body c=0.6 d=1.36 hanches neck=rond zip|____b__XAAAA#1
body c=0.6 d=1.37 lacet neck=rond trous|____b__XAAAA#1
body c=0.65 d=1.23 dos lacet neck=v|_5__-Z_XAAAA#1
body c=0.65 d=1.27 lacet losange neck=coeur queue|_w___w_XAAAA|_w___w_XAAAA|-Q___w_XAAAA#1
body c=0.65 dos losange neck=montant|____-Z_XAAAA#1
body c=0.65 hanches m=0.0 neck=montant|____b__XAAAA#1
body c=0.7 cotes lacet neck=goutte|_2Zv___XAAAA#1
body c=0.7 hanches losange neck=goutte|_2__b__XAAAA#1
body c=0.7 m=0.08 neck=montant neon|_______XAAAA#1
body c=0.75 cotes d=1.24 neck=v zip|_5Zv___XAAAA#1
body c=0.75 cotes d=1.25 neck=v|_5Zv___XAAAA#1
body c=0.75 d=1.24 neck=v zip|_5_____XAAAA#1
body c=0.75 d=1.266 neck=coeur panneaux queue|_w___w_XAAAA|_w___w_XAAAA|-Q___w_XAAAA#1
body c=0.75 d=1.3 neck=carre queue zip|_5_____XAAAA#1
body c=0.75 losange neck=goutte|_2_____XAAAA#1
body c=0.8 d=1.268 neck=coeur queue|_w___w_XAAAA|_w___w_XAAAA|-Q___w_XAAAA#1
body c=0.8 d=1.28 neck=droit qs=1 queue zip|_w___w_XAAAA#1,9,10
body c=0.8 d=1.285 lacet losange neck=droit|_w___w_XAAAA#1,1,9
body c=0.8 d=1.285 losange neck=droit ventre|_w-Z_w_XAAAA#1,1,9
body c=0.8 d=1.29 neck=carre neon|_5_____XAAAA#1
body c=0.8 hanches neck=montant zip|____b__XAAAA#1
body c=0.85 cotes d=1.2 neck=v|-ZZv___XAAAA#1,7,8
body c=0.85 cotes d=1.258 lacet neck=coeur qs=7 queue|_wZv_w_XAAAA|-QZv_w_XAAAA#1,1,11
body c=0.85 d=1.19 neck=plongeant queue|-Z_____XAAAA#12,4,5
body c=0.85 d=1.27 neck=coeur trous|_w__bw_XAAAA|_w__bw_XAAAA|-Q__bw_XAAAA#1
body c=0.9 d=1.3 neck=carre neon trous|_5__b__XAAAA#1
body c=0.9 hanches neck=montant neon queue|____b__XAAAA#1
body cotes d=1.19 neck=plongeant neon|-ZZv___XAAAA#12,4,5
body d=1.17 neck=plongeant|-Z_____XAAAA#5,13,14
body d=1.18 dos hanches neck=plongeant|-Z__aZ_XAAAA#4,5,6
body d=1.19 lacet neck=plongeant|-Z_____XAAAA#12,4,5
body d=1.24 hanches neck=v panneaux|_5__b__XAAAA#1
body d=1.24 m=0.45 neck=v panneaux|_5_____XAAAA#1
body d=1.25 neck=v|_5_____XAAAA#1
body d=1.268 neck=coeur queue|_w___w_XAAAA|_w___w_XAAAA|-Q___w_XAAAA#1
body d=1.27 neck=coeur|_w___w_XAAAA|_w___w_XAAAA|-Q___w_XAAAA#1
body d=1.28 lacet neck=droit|_w___w_XAAAA#1,9,10
body d=1.29 dos neck=droit|_w__-Q_XAAAA#1
bottes !fourrure h=0.05 y=0.36|AAAAAAAAAA44
bottes !fourrure h=0.055 y=0.36|AAAAAAAAAA44
bottes !fourrure h=0.06 y=0.24|AAAAAAAAAA44
bottes !fourrure h=0.06 y=0.42|AAAAAAAAAA__
bottes !fourrure h=0.06 y=0.44|AAAAAAAAAA__
bottes !fourrure lacets souples y=0.4|AAAAAAAAAA44
bottes !fourrure y=0.3|AAAAAAAAAA44
bottes !fourrure y=0.34|AAAAAAAAAA44
bottes !fourrure y=0.4|AAAAAAAAAA44
bottes boucles h=0.03 y=0.4|AAAAAAAAAA44
bottes boucles h=0.045 n=4 y=0.44|AAAAAAAAAA__
bottes boucles h=0.045 y=0.36|AAAAAAAAAA44
bottes boucles h=0.06 n=5 y=0.46|AAAAAAAAAA__
bottes boucles h=0.06 plateforme y=0.32|AAAAAAAAAA44
bottes boucles h=0.07 plateforme y=0.4|AAAAAAAAAA44
bottes boucles h=0.075 y=0.36|AAAAAAAAAA44
bottes boucles h=0.08 n=5 plateforme y=0.6|AAAAAAAAAA__
bottes boucles h=0.08 plateforme y=0.62|AAAAAAAA44__
bottes boucles h=0.09 n=5 plateforme y=0.5|AAAAAAAAAA__
bottes boucles h=0.09 plateforme y=0.5|AAAAAAAAAA__
bottes boucles lacets y=0.3|AAAAAAAAAA44
bottes boucles n=2 revers y=0.46|AAAAAAAAAA__
bottes boucles n=3 rangers y=0.36|AAAAAAAAAA44
bottes boucles n=4 rangers y=0.4|AAAAAAAAAA44
bottes boucles rangers y=0.32|AAAAAAAAAA44
bottes boucles rangers y=0.38|AAAAAAAAAA44
bottes boucles souples y=0.3|AAAAAAAAAA44
bottes coque lacets y=0.3|AAAAAAAAAA44
bottes coque plaque y=0.26|AAAAAAAAAA44
bottes coque th=0.03 y=0.36|AAAAAAAAAA44
bottes coque th=0.03 y=0.38|AAAAAAAAAA44
bottes coque y=0.3|AAAAAAAAAA44
bottes h=0.006 lacets th=0.01 y=0.28|AAAAAAAAAA44
bottes h=0.02 plaque y=0.38 zip|AAAAAAAAAA44
bottes h=0.02 revers y=0.68|AAAAAAAA44__
bottes h=0.03 plaque y=0.4|AAAAAAAAAA44
bottes h=0.03 plaque y=0.43|AAAAAAAAAA__
bottes h=0.03 plaque y=0.55|AAAAAAAAAA__
bottes h=0.03 revers y=0.38|AAAAAAAAAA44
bottes h=0.03 y=0.4|AAAAAAAAAA44
bottes h=0.03 y=0.45 zip|AAAAAAAAAA__
bottes h=0.035 lacets y=0.3|AAAAAAAAAA44
bottes h=0.035 lacets y=0.47|AAAAAAAAAA__
bottes h=0.035 plateforme y=0.4|AAAAAAAAAA44
bottes h=0.035 y=0.26 zip|AAAAAAAAAA44
bottes h=0.035 y=0.42|AAAAAAAAAA__
bottes h=0.04 lacets y=0.44|AAAAAAAAAA__
bottes h=0.04 pointe y=0.37|AAAAAAAAAA46
bottes h=0.04 y=0.45|AAAAAAAAAA__
bottes h=0.045 y=0.36|AAAAAAAAAA44
bottes h=0.045 y=0.4|AAAAAAAAAA44
bottes h=0.05 lacets y=0.3|AAAAAAAAAA44
bottes h=0.05 pointe y=0.34|AAAAAAAAAA44
bottes h=0.05 y=0.38|AAAAAAAAAA44
bottes h=0.05 y=0.4|AAAAAAAAAA44
bottes h=0.05 y=0.44|AAAAAAAAAA__
bottes h=0.05 y=0.44 zip|AAAAAAAAAA__
bottes h=0.055 lacets y=0.38|AAAAAAAAAA44
bottes h=0.055 revers y=0.5|AAAAAAAAAA__
bottes h=0.055 y=0.4|AAAAAAAAAA44
bottes h=0.055 y=0.46 zip|AAAAAAAAAA__
bottes h=0.06 neon y=0.46|AAAAAAAAAA__
bottes h=0.06 plaque y=0.44|AAAAAAAAAA__
bottes h=0.06 plateforme y=0.36|AAAAAAAAAA44
bottes h=0.06 pointe y=0.42|AAAAAAAAAA__
bottes h=0.06 y=0.34|AAAAAAAAAA44
bottes h=0.06 y=0.42|AAAAAAAAAA__
bottes h=0.06 y=0.5|AAAAAAAAAA__
bottes h=0.065 lacets pointe y=0.34|AAAAAAAAAA44
bottes h=0.065 revers y=0.5|AAAAAAAAAA__
bottes h=0.065 revers y=0.52|AAAAAAAAAA__
bottes h=0.07 lacets y=0.34|AAAAAAAAAA44
bottes h=0.07 plaque plateforme y=0.44|AAAAAAAAAA__
bottes h=0.07 plaque y=0.44|AAAAAAAAAA__
bottes h=0.07 plateforme y=0.26|AAAAAAAAAA44
bottes h=0.07 y=0.42|AAAAAAAAAA__
bottes h=0.07 y=0.44|AAAAAAAAAA__
bottes h=0.07 y=0.5|AAAAAAAAAA__
bottes h=0.075 lacets y=0.44|AAAAAAAAAA__
bottes h=0.075 pointe y=0.6|AAAAAAAAA4__
bottes h=0.075 y=0.56|AAAAAAAAAA__
bottes h=0.075 y=0.7|AAAAAAAA44__
bottes h=0.08 plaque y=0.6|AAAAAAAAAA__
bottes h=0.08 plateforme y=0.32|AAAAAAAAAA44
bottes h=0.08 plateforme y=0.36|AAAAAAAAAA44
bottes h=0.08 pointe y=0.5|AAAAAAAAAA__
bottes h=0.08 y=0.44|AAAAAAAAAA__
bottes h=0.08 y=0.66|AAAAAAAA44__
bottes h=0.08 y=0.68|AAAAAAAA44__
bottes h=0.085 plateforme y=0.66|AAAAAAAA44__
bottes h=0.085 y=0.3|AAAAAAAAAA44
bottes h=0.09 lacets y=0.42|AAAAAAAAAA__
bottes h=0.09 plateforme y=0.55|AAAAAAAAAA__
bottes h=0.09 plateforme y=0.62|AAAAAAAA44__
bottes h=0.09 y=0.25|AAAAAAAAAA44
bottes h=0.09 y=0.62|AAAAAAAA44__
bottes h=0.09 y=0.7|AAAAAAAA44__
bottes h=0.095 plateforme y=0.42|AAAAAAAAAA__
bottes h=0.095 y=0.62|AAAAAAAA44__
bottes h=0.1 y=0.6|AAAAAAAAAA__
bottes lacets revers y=0.32|AAAAAAAAAA44
bottes lacets revers y=0.6|AAAAAAAAAA__
bottes lacets souples y=0.36|AAAAAAAAAA44
bottes lacets souples y=0.38|AAAAAAAAAA44
bottes lacets y=0.26|AAAAAAAAAA44
bottes lacets y=0.32 zip|AAAAAAAAAA44
bottes plaque rangers y=0.36|AAAAAAAAAA44
bottes plaque y=0.42|AAAAAAAAAA__
bottes plaque y=0.42 zip|AAAAAAAAAA__
bottes plaque y=0.48|AAAAAAAAAA__
bottes plateforme y=0.35 zip|AAAAAAAAAA44
bottes rangers y=0.26|AAAAAAAAAA44
bottes rangers y=0.27|AAAAAAAAAA44
bottes rangers y=0.28|AAAAAAAAAA44
bottes rangers y=0.3|AAAAAAAAAA44
bottes rangers y=0.32|AAAAAAAAAA44
bottes rangers y=0.34|AAAAAAAAAA44
bottes rangers y=0.36|AAAAAAAAAA44
bottes souples y=0.26|AAAAAAAAAA44
bottes souples y=0.36|AAAAAAAAAA44
bottes th=0.024 y=0.4|AAAAAAAAAA44
bottes th=0.025 y=0.36|AAAAAAAAAA44
bottes th=0.026 y=0.38|AAAAAAAAAA44
bottes th=0.03 y=0.42|AAAAAAAAAA__
bottes y=0.36 zip|AAAAAAAAAA44
bottes y=0.4|AAAAAAAAAA44
bottes y=0.42|AAAAAAAAAA__
bretelles boucles croise off=0.01 w=0.016|CZAAAAAAAAAA#15
bretelles boucles off=0.011 w=0.012|CZAAAJAAAAAA#16
bretelles boucles off=0.013 w=0.014|CZAAAJAAAAAA#17
bretelles boucles off=0.0135 w=0.011|CZAAAJAAAAAA#18
bretelles boucles off=0.0165 w=0.015|CZAAAJAAAAAA#17
cape dechiree droite len=0.6|AAAAMzBAAAAA
cape dechiree g=0.9 len=0.4|AAAA__AAAAAA
cape dechiree g=1.0 len=0.55|AAAA__HAAAAA
cape dechiree g=1.6 len=0.6|AAAA__HAAAAA
cape dechiree g=1.7 len=0.8|AAAA___A3AAA
cape dechiree len=0.75|AAAA___AHAAA
cape g=1.2 len=0.45|AAAA__HAAAAA
cape g=1.35 len=0.9|AAAA___A_AAA
cape g=1.5 len=0.7|AAAA___AHAAA
cape g=1.5 len=0.8|AAAA___A_AAA
cape g=1.5 len=0.95|AAAA___A_AHA
cape g=1.6 len=0.6|AAAA___AAAAA
cape g=1.6 len=0.85|AAAA___A_AAA
cape g=1.6 len=0.9|AAAA___A_AAA
cape g=1.6 len=0.95|AAAA___A_AHA
cape g=1.6 len=0.98|AAAA___A_AHA
cape g=1.7 len=0.6|AAAA___AAAAA
cape g=1.7 len=0.7|AAAA___AHAAA
cape g=1.7 len=0.95|AAAA___A_AHA
cape g=1.7 len=0.98|AAAA___A_AHA
cape g=1.8 len=0.5|AAAA__HAAAAA
cape g=1.8 len=0.6|AAAA___AAAAA
cape g=1.8 len=0.7|AAAA___AHAAA
cape g=1.8 len=0.98|AAAA___A_AHA
cape g=1.9 len=0.6|AAAA___AAAAA
cape gauche len=0.55|AAAAzMEAAAAA
cape gauche len=0.7|AAAAzMkAEAAA
capelet g=0.35 len=0.06|AJAAAPAAAAAA
capelet g=0.4 len=0.07|AJAAAPAAAAAA
capelet g=0.4 len=0.16|CZAACfAAAAAA#19
capelet g=0.5 len=0.05|AJAAAPAAAAAA
capelet g=0.55|AJAAAPAAAAAA#20
capelet g=0.6 len=0.05|AJAAAPAAAAAA
capelet g=0.7 len=0.06|AJAAAPAAAAAA
capelet g=0.7 len=0.1|CZAAAPAAAAAA#21
capelet g=0.8 len=0.12|CZAAAPAAAAAA#22
capelet g=0.9 len=0.14|AJAAAPAAAAAA#23
chemise|______AAAAAA|______AAAAAA|_5____AAAAAA#24
chemise ample nouee|__APD_AAAAAA|__APD_AAAAAA|_5APD_AAAAAA#24
chemise courtes|______AAAAAA|______AAAAAA|_5____AAAAAA#24
chemise courtes nouee|__APD_AAAAAA|__APD_AAAAAA|_5APD_AAAAAA#24
chemise fermee|______AAAAAA#24
chemise fermee m=0.35|______AAAAAA#24
chemise fermee m=0.5|______AAAAAA#24
chemise lacet m=0.42|______AAAAAA|______AAAAAA|_5____AAAAAA#24
chemise m=0.3|______AAAAAA|______AAAAAA|_5____AAAAAA#24
chemise m=0.38 nouee|__APD_AAAAAA|__APD_AAAAAA|_5APD_AAAAAA#24
chemise m=0.44|______AAAAAA|______AAAAAA|_5____AAAAAA#24
chemise m=0.46|______AAAAAA|______AAAAAA|_5____AAAAAA#24
chemise nouee|__APD_AAAAAA|__APD_AAAAAA|_5APD_AAAAAA#24
collants|AA8AAA______#25
collants couture|AA8AAA______#25
combi|____________#1
combi ample genoux|____________#1
combi ample low=0.2 ouvert|____________|_5__________#1
combi ample low=0.44 m=0.15 ouvert|__________AA|_5________AA#1
combi ample m=0.12 ouvert|____________|_5__________#1
combi ample ouvert surpique|____________|_5__________#1
combi ample surpique|____________#1
combi cotes|____________#1
combi cotes d=1.24 neck=v|_5__________#1
combi cotes genoux ouvert surpique|____________|_5__________#1
combi cotes hanches neck=montant|____b_______#1
combi cotes low=0.5 m=0.0 neck=licou sans|_2________AA#1
combi cotes ouvert surpique|____________|_5__________#1
combi cotes panneaux|____________#1
combi d=1.17 hanches low=0.5 m=0.05 neck=plongeant sans|-Z__b_____AA#13
combi d=1.18 dos neck=plongeant|-Z__________#5
combi d=1.2 neck=v sans|-Z__________#7
combi d=1.22 dos neck=v sans|_5__________#1
combi d=1.22 neck=v sans|_5__________#1
combi d=1.22 neck=v surpique|_5__________#1
combi d=1.23 neck=v panneaux|_5__________#1
combi d=1.26 low=0.7 m=0.2 neck=v sans|_5______HHAA#1
combi d=1.4 neck=montant plis|____________#1
combi genoux|____________#1
combi genoux neck=montant surpique|____________#1
combi genoux ouvert surpique|____________|_5__________#1
combi hanches low=0.78 m=0.09 neck=goutte sans|_2__b___AAAA#1
combi losange neck=goutte panneaux|_2__________#1
combi low=-1 surpique|____________#1
combi neck=montant|____________#1
combi neck=montant sans|____________#1
combi neon|____________#1
combi panneaux|____________#1
combi panneaux plis sans|____________#1
combi panneaux sans|____________#1
combi sans|____________#1
combi surpique|____________#1
corset back=1.4 boucles low=0.98 neck=montant|______AAAAAA#24
corset back=1.4 busc neck=montant|______ACAAAA#24
corset back=1.4 lacet neck=montant|______ACAAAA#24
corset baleines busc neck=droit|-Q___wACAAAA|8A___wACAAAA#26,27,28
corset baleines d=1.2 lacet neck=v volant|-Z___5ACAAAA#24,29,30
corset baleines d=1.22 neck=v|_5___5ACAAAA#24
corset baleines d=1.256 lacet neck=coeur|_w___wACAAAA|-Q___wACAAAA#24,31,32
corset baleines d=1.256 neck=coeur|_w___wACAAAA|-Q___wACAAAA#24,31,32
corset baleines sous|AA__8AAAAAAA
corset boucles d=1.2 neck=plongeant|-Z___5ACAAAA#29,33,34
corset boucles d=1.25 neck=v|_5___5ACAAAA#24
corset boucles d=1.254|-Q___wACAAAA|-Q___wACAAAA|8A___wACAAAA#24,35,36
corset boucles d=1.255 neck=coeur|_w___wACAAAA|-Q___wACAAAA|8A___wACAAAA#24,37,38
corset boucles d=1.26 lacet neck=coeur|_w___wACAAAA|-Q___wACAAAA#24,24,35
corset boucles d=1.27 lacet neck=droit|_w___wACAAAA|-Q___wACAAAA|8A___wACAAAA#39,26,40
corset boucles low=0.97 neck=montant|_____5ACAAAA#24
corset boucles neck=carre|-Z___5ACAAAA#41,42,43
corset boucles neck=coeur|_w___wACAAAA|-Q___wACAAAA#24,24,31
corset boucles neck=droit|-Q___wACAAAA|8A___wACAAAA#26,27,28
corset boucles sous|AA__8AAAAAAA
corset busc d=1.2 neck=plongeant|-Z___5ACAAAA#29,33,34
corset busc d=1.23 neck=v|_5___5ACAAAA#24
corset busc d=1.258|_w___wACAAAA|-Q___wACAAAA#24,24,44
corset busc d=1.26 neck=coeur|_w___wACAAAA|-Q___wACAAAA#24,24,35
corset busc d=1.262 neck=coeur|_w___wACAAAA|-Q___wACAAAA#24,24,31
corset busc d=1.285 neck=droit|_w___wACAAAA#24,24,39
corset busc lacet neck=carre|-Z___5ACAAAA#41,42,43
corset busc neck=carre|-Z___5ACAAAA#41,42,43
corset busc neck=droit|-Q___wACAAAA|8A___wACAAAA#26,27,28
corset busc sous|AA__8AAAAAAA
corset busc sous volant|AA__8AAAAAAA
corset d=1.18 lacet neck=plongeant volant|-Z___5ACAAAA#45,46,47
corset d=1.21 lacet neck=plongeant|-Z___5ACAAAA#24,29,48
corset d=1.23 lacet neck=v volant|_5___5ACAAAA#24
corset d=1.24 neck=v|_5___5ACAAAA#24
corset d=1.256 lacet volant|_w___wACAAAA|-Q___wACAAAA#24,31,32
corset d=1.258 lacet neck=coeur|_w___wACAAAA|-Q___wACAAAA#24,24,44
corset d=1.262 lacet neck=coeur volant|_w___wACAAAA|-Q___wACAAAA#24,24,31
corset d=1.264 lacet neck=coeur volant|_w___wACAAAA|_w___wACAAAA|-Q___wACAAAA#24
corset d=1.33 lacet neck=bateau|_w___wACAAAA#24
corset lacet neck=carre volant|-Z___5ACAAAA#41,42,43
corset lacet neck=droit volant|-Q___wACAAAA|8A___wACAAAA#26,27,28
corset lacet sous|AA__8AAAAAAA
cuissards|AAAAAAAAA_AA
culotte anneaux c=0.5|AAAAAA_XAAAA#25
culotte anneaux c=0.6|AAAAAA_XAAAA#25
culotte anneaux c=0.7|AAAAAA_XAAAA#25
culotte anneaux c=0.75|AAAAAA_XAAAA#25
culotte anneaux c=0.8|AAAAAA_XAAAA#25
culotte anneaux c=0.85|AAAAAA_XAAAA#25
culotte anneaux c=0.9|AAAAAA_XAAAA#25
culotte boutons c=0.35 haute|AA8AAA__AAAA|AA8AAA_fAAAA|AA8AAA_XAAAA#25
culotte c=0.15 haute|AA8AAA__AAAA#25
culotte c=0.3 haute|AA8AAA__AAAA|AA8AAA__AAAA|AA8AAA_XAAAA#25
culotte c=0.35 haute|AA8AAA__AAAA|AA8AAA_fAAAA|AA8AAA_XAAAA#25
culotte c=0.4 noeud|AAAAAA__AAAA|AAAAAA_XAAAA#25
culotte c=0.45|AAAAAA_fAAAA|AAAAAA_XAAAA#25
culotte c=0.45 noeuds|AAAAAA_fAAAA|AAAAAA_XAAAA#25
culotte c=0.5|AAAAAA_XAAAA#25
culotte c=0.5 haute|AA8AAA_XAAAA#25
culotte c=0.55|AAAAAA_XAAAA#25
culotte c=0.55 noeud|AAAAAA_XAAAA#25
culotte c=0.6|AAAAAA_XAAAA#25
culotte c=0.6 haute|AA8AAA_XAAAA#25
culotte c=0.6 noeuds|AAAAAA_XAAAA#25
culotte c=0.65 haute lacet|AA8AAA_XAAAA#25
culotte c=0.65 volants|AAAAAA_XAAAA#25
culotte c=0.7|AAAAAA_XAAAA#25
culotte c=0.7 haute|AA8AAA_XAAAA#25
culotte c=0.7 noeud|AAAAAA_XAAAA#25
culotte c=0.75 haute|AA8AAA_XAAAA#25
culotte c=0.8 haute|AA8AAA_XAAAA#25
culotte c=0.85|AAAAAA_XAAAA#25
culotte c=0.85 haute|AA8AAA_XAAAA#25
culotte c=0.9 haute|AA8AAA_XAAAA#25
culotte haute|AA8AAA_XAAAA#25
culotte haute noeuds|AA8AAA_XAAAA#25
culotte haute volants|AA8AAA_XAAAA#25
culotte noeuds|AAAAAA_XAAAA#25
culotte short|AAAAAA__AAAA#25
culotte short volants|AAAAAA__AAAA#25
culotte volants|AAAAAA_XAAAA#25
echarpe|IQCEggAAAAAA#49
echarpe off=0.01|IQCEggAAAAAA#49
echarpe off=0.012|IQCEggAAAAAA#49
echarpe off=0.018|IQCEggAAAAAA#49
echarpe off=0.021|IQCEggAAAAAA#49
echarpe off=0.022|IQCEggAAAAAA#49
gilet|_5APD_AAAAAA#24
gilet nu|_5APD_AAAAAA#24
gilet radio|_5APD_AAAAAA#24
harnais !croix hanches w=0.012|CZBmAJAAHAAA#50
harnais !croix w=0.008|AJAAAJAAAAAA#51
harnais off=0.0135 w=0.008|AJAAAJAAAAAA#52
harnais w=0.009|AJAAAJAAAAAA#53
jambarts|AAAAAAAAAAA_
jambarts neon|AAAAAAAAAAA_
jambarts y=0.44|AAAAAAAAAAA_
jambieres low=0.1 y=0.3|AAAAAAAAAA44
jambieres low=0.1 y=0.36|AAAAAAAAAA44
jambieres low=0.1 y=0.42|AAAAAAAAAA__
jambieres low=0.12 y=0.32|AAAAAAAAAA44
jambieres low=0.12 y=0.36|AAAAAAAAAA44
jambieres low=0.12 y=0.4|AAAAAAAAAA44
jambieres low=0.14 y=0.34|AAAAAAAAAA44
jambieres low=0.14 y=0.36|AAAAAAAAAA44
jambieres low=0.14 y=0.4|AAAAAAAAAA44
jambieres low=0.14 y=0.42|AAAAAAAAAA__
jambieres low=0.16 y=0.34|AAAAAAAAAA44
jambieres low=0.2 y=0.32|AAAAAAAAAA44
jambieres low=0.2 y=0.36|AAAAAAAAAA44
jarretiere|AAAAAAAAAGAA
jarretiere droite|AAAAAAAAABAA
jupe asym js=7 jupon len=0.36|AA8AAA____AA|AA8AAA__HfAA
jupe asym len=0.26 y=0.98|AAAAAA__DfAA
jupe asym len=0.3|AA8AAA__DfAA
jupe asym len=0.3 tw=0.02|AA8AAA__DfAA
jupe asym len=0.32|AA8AAA__DfAA
jupe asym len=0.34|AA8AAA__DfAA
jupe asym len=0.36|AA8AAA__DfAA
jupe asym len=0.38 y=0.99|AAAAAA__P_AA|AAAAAA__P_AA|AAAAAA__HfAA
jupe asym len=0.4|AA8AAA__P_AA|AA8AAA__LfAA|AA8AAA__DfAA
jupe asym len=0.4 y=1.0|AA8AAA__P_AA|AA8AAA__P_AA|AA8AAA__HfAA
jupe asym len=0.45|AA8AAA__P_AB|AA8AAA__P_AA|AA8AAA__PfAA
jupe asym len=0.5|AA8AAA__P_AB|AA8AAA__P_AB|AA8AAA__P_AA
jupe asym len=0.55|AA8AAA____BD|AA8AAA__f_AD|AA8AAA__P_AB
jupe asym len=0.6 y=1.0|AA8AAA____BP|AA8AAA____BP|AA8AAA____AD
jupe ballon js=S jupon len=0.5|AA8AAA____AA
jupe ballon len=0.32|AA8AAA__HHAA|AA8AAA__HHAA|AA8AAA__AAAA
jupe ballon len=0.34|AA8AAA__HHAA
jupe ballon len=0.7|AA8AAA____HH
jupe crayon fendue fx=0.5 len=0.38|AA8AAA__HHAA
jupe crayon fendue fx=0.6 len=0.5|AA8AAA____AA|AA8AAA____AA|AA8AAA___vAA
jupe crayon fendue fx=1.0 len=0.24|AA8AAA__AAAA
jupe crayon fendue fx=1.2 len=0.26|AA8AAA__AAAA
jupe crayon fendue fx=1.3 len=0.4|AA8AAA____AA|AA8AAA__HHAA
jupe crayon fendue fx=1.4 len=0.3|AA8AAA__HHAA|AA8AAA__HHAA|AA8AAA__AAAA
jupe crayon fendue len=0.42|AA8AAA___bAA|AA8AAA___bAA|AA8AAA__HDAA
jupe crayon len=0.26|AA8AAA__AAAA
jupe crayon len=0.3|AA8AAA__HHAA|AA8AAA__HHAA|AA8AAA__AAAA
jupe crayon len=0.36|AA8AAA__HHAA
jupe evasee fl=0.09 len=0.18 w=6|AA8AAA__AAAA
jupe evasee fl=0.12 len=0.25|AA8AAA__AAAA
jupe evasee fl=0.14 js=n jupon len=0.27|AA8AAA__HHAA|AA8AAA__HHAA|AA8AAA__AAAA
jupe evasee fl=0.15 jupon len=0.28|AA8AAA__HHAA
jupe evasee fl=0.16 jupon len=0.22|AA8AAA__AAAA
jupe evasee fl=0.17 jupon len=0.32|AA8AAA__HHAA
jupe evasee jupon len=0.26|AA8AAA__HHAA|AA8AAA__HHAA|AA8AAA__AAAA
jupe evasee jupon len=0.27|AA8AAA__HHAA|AA8AAA__HHAA|AA8AAA__AAAA
jupe evasee len=0.3|AA8AAA__HHAA|AA8AAA__HHAA|AA8AAA__AAAA
jupe fendue fl=0.06 fx=0.5 longue y=0.99|AAAAAA_____9|AAAAAA_____t|AAAAAA___v_t
jupe fendue fl=0.08 fx=0.5 longue y=1.02|AA8AAA_____t
jupe fendue fl=0.08 fx=1.2 longue|AA8AAA_____f
jupe fendue fl=0.09 fx=0.6 longue y=1.02|AA8AAA_____v|AA8AAA_____t|AA8AAA_____p
jupe fendue fl=0.1 fx=0.35 longue|AA8AAA_____9|AA8AAA___v_9|AA8AAA___v_t
jupe fendue fl=0.1 fx=1.0 len=0.8 longue y=0.985|AAAAAA___f_f|AAAAAA___f_b
jupe fendue fl=0.12 fx=0.6 longue|AA8AAA_____v|AA8AAA_____v|AA8AAA_____p
jupe fendue fl=0.16 fx=0.4 len=0.88 longue y=1.0|AA8AAA_____t
jupe fendue fl=0.16 fx=0.7 len=0.66 longue|AA8AAA____HD|AA8AAA___fHD|AA8AAA___bHD
jupe fendue fl=0.2 fx=0.6 len=0.92 longue traine|AA8AAA______|AA8AAA_____r
jupe fendue fl=0.24 fx=0.8 len=0.94 longue traine|AA8AAA___f_b
jupe fendue fx=0.2 len=0.84 longue|AA8AAA_9_t_9
jupe fendue fx=0.3 len=0.86 tulipe|AA8AAA___t__|AA8AAA___t__|AA8AAA___t_H
jupe fendue fx=0.4 len=0.6 tulipe|AA8AAA____HF|AA8AAA___vHA|AA8AAA___vAA
jupe fendue fx=0.45 sirene traine|AA8AAA___v_t
jupe fendue fx=0.5 longue traine|AA8AAA_____v|AA8AAA_____t
jupe fendue fx=0.5 sirene|AA8AAA___v_t
jupe fendue fx=0.8 sirene|AA8AAA_____7|AA8AAA___f_7|AA8AAA___f_b
jupe fendue fx=0.9 longue|AA8AAA___f_b
jupe fendue fx=0.9 sirene|AA8AAA___f_b|AA8AAA___b_b
jupe fendue fx=1.1 sirene|AA8AAA___f_f|AA8AAA___f_b
jupe fendue fx=1.3 longue y=0.99|AAAAAA______
jupe fendue len=0.5 tulipe|AA8AAA___fAA|AAcAAA___bAA|AA8AAA___LAA
jupe fendue len=0.9 longue|AAcAAA___f_7|AAcAAA___f_b
jupe fendue longue|AAcAAA___f_b
jupe fendue sirene|AA8AAA___b_7|AA8AAA___b_b
jupe fl=0.13 len=0.23 patineuse|AA8AAA__AAAA
jupe fl=0.13 len=0.24 patineuse|AA8AAA__AAAA
jupe fl=0.17 jupon len=0.8 longue|AA8AAA______
jupe fl=0.2 jupon len=0.88 longue|AA8AAA______
jupe fl=0.2 len=0.94 longue traine|AA8AAA______
jupe fl=0.24 jupon len=0.88 longue|AA8AAA______
jupe fl=0.3 jupon len=0.92 longue|AA8AAA______
jupe fx=0.3 len=0.7 pareo|AAgAAA___tHB
jupe fx=0.6 len=0.45 pareo tw=0.022|AAwAAA___PAA|AAwAAA___LAA
jupe fx=1.1 len=0.6 pareo|AAgAAA___fDB|AAgAAA___bDB
jupe fx=1.4 len=0.55 pareo|AAgAAA____AA
jupe fx=2.2 len=0.35 pareo|AAgAAA__DHAA
jupe jupon len=0.22 n=24 plissee|AA8AAA__AAAA
jupe jupon len=0.24 patineuse|AA8AAA__HHAA|AA8AAA__AAAA
jupe lanieres len=0.2 n=12|AA8AAA__AAAA|AA8AAA3_AAAA|AA8AAAH3AAAA
jupe lanieres len=0.26 n=14|AA8AAA__DEAA|AA8AAA__CAAA|AA8AAA__AAAA
jupe lanieres len=0.32 n=12|AA8AAA__HHAA|AA8AAA__GGAA|AA8AAA__AEAA
jupe lanieres len=0.34 n=14|AA8AAA__HHAA|AA8AAA__HHAA|AA8AAA__HGAA
jupe lanieres len=0.35 n=18|AA8AAA_3HHAA|AA8AAA_3HHAA|AA8AAA__HCAA
jupe lanieres len=0.4 n=16|AA8AAA__HWAA|AA8AAA__HGAA
jupe lanieres len=0.45 n=12|AA8AAA__33AA|AA8AAA__n3AA|AA8AAA__nnAA
jupe lanieres len=0.5 n=10|AA8AAA____AA
jupe len=0.12 tutu|AA8AAA__AAAA
jupe len=0.13 tutu|AA8AAA__AAAA
jupe len=0.14 n=24 plissee|AA8AAA__AAAA
jupe len=0.15 n=28 plissee y=0.99|AAAAAA__AAAA
jupe len=0.15 patineuse y=0.99|AAAAAA__AAAA
jupe len=0.17 n=20 plissee|AA8AAA__AAAA
jupe len=0.17 tutu|AA8AAA__AAAA
jupe len=0.18 n=16 plissee|AA8AAA__AAAA
jupe len=0.2 n=18 plissee|AA8AAA__AAAA
jupe len=0.2 n=26 plissee|AA8AAA__AAAA
jupe len=0.2 tulipe|AA8AAA__HHAA
jupe len=0.24 patineuse y=1.02|AA8AAA__AAAA
jupe len=0.24 tulipe|AA8AAA__HHAA
jupe len=0.25 n=20 plissee|AA8AAA__AAAA
jupe len=0.27 patineuse w=7|AA8AAA__AAAA
jupe len=0.3 pareo|AAgAAA__HBAA
jupe len=0.32 patineuse|AA8AAA__HHAA|AA8AAA__HHAA|AA8AAA__AAAA
jupe len=0.34 tulipe|AA8AAA__HHAA
jupe len=0.5 pareo|AAgAAA___bAA
jupe n=10 ouverte plaques|AA8AAA3_AAAA
jupe n=10 plaques|AA8AAA3_AAAA
jupe n=7 ouverte plaques|AA8AAA__AAAA
jupe n=8 ouverte plaques|AA8AAA_fAAAA
jupe n=8 plaques|AA8AAA_fAAAA
jupe n=9 ouverte plaques|AA8AAA_3AAAA
jupe n=9 plaques|AA8AAA_3AAAA
jupe pareo|AAgAAA_f_LAA
jupe sirene|AA8AAA______
kimono court len=0.2 obi=B|________AAAA#24
kimono court len=0.24 obi=F|________AAAA#24
kimono court len=0.3 longobi obi=B|________AAAA#24
kimono court len=0.3 longobi obi=S|________AAAA#24
kimono court len=0.4 obi=B|________AAAA#24
kimono court obi=B|________AAAA#24
kimono len=0.6 obi=B|__________HH|_________vHF|_________tHF#24
kimono len=0.7 longobi obi=S obip=chevrons|__________HH|_________vHF|_________tHF#24
leggings|AA8AAA______#25
leggings bande y=1.05|AA8AAA______#25
leggings low=0.12 y=1.06|AA8AAA______#25
leggings low=0.3|AA8AAA____HH#25
leggings low=0.32|AA8AAA____HH#25
leggings low=0.35|AA8AAA____HH#25
leggings neon|AA8AAA______#25
leggings y=1.02 zebre|AA8AAA______#25
leggings zebre|AA8AAA______#25
manteau boutons haut len=0.42|mZmZ___t_tAA#54,54,55
manteau boutons len=0.62 poches revers|mZmZ___t_tHF#54,54,55
manteau ceinture haut len=0.72|mZmZ___t_tHF#54,54,55
manteau clous epaulettes len=0.68 roulees|mZmZ___t_tHF#54,54,55
manteau epaulettes fl=0.16 len=0.7 revers|mZmZ___t_tHF#54,54,55
manteau epaulettes len=0.88 revers traine|mZmZ___t_t_t#54,54,55
manteau fl=0.08 len=0.42 revers roulees|mZmZ___t_tAA#54,54,55
manteau fl=0.1 haut len=0.35 roulees|mZmZ___tHFAA#54,54,55
manteau fl=0.1 haut len=0.7 zip|mZmZ___t_tHF#54,54,55
manteau fl=0.18 len=0.74 roulees|mZmZ___t_tHF#54,54,55
manteau fl=0.2 len=0.9 revers sans traine|mZmZ___t_t_t#54,54,55
manteau len=0.5 poches roulees|mZmZ___t_tAA#54,54,55
pans devant len=0.55 off=0.03|AAYAAAASAQAA
pans devant len=0.6 off=0.014 pointe|AAAAAAASAAAA
pans devant len=0.6 off=0.03 pointe|AAYAAAASASAA
pans len=0.45 off=0.09|AAYAAASSSSAA
pans len=0.5|AAAAAASSAAAA
pans len=0.65 off=0.02|AAAAAASSAAAA
pantalon|AA8AAA______#25
pantalon ample|AA8AAA______#25
pantalon ample bande evase|AA8AAA______#25
pantalon ample cs=S|AA8AAA______#25
pantalon ample rentre|AA8AAA____HH#25
pantalon bande|AA8AAA______#25
pantalon bande evase|AA8AAA______#25
pantalon bande rentre|AA8AAA____HH#25
pantalon bande slim|AA8AAA______#25
pantalon cargo|AA8AAA______#25
pantalon cargo cs=B|AA8AAA______#25
pantalon cargo cs=S|AA8AAA______#25
pantalon cargo rentre|AA8AAA____HH#25
pantalon clous rentre slim|AA8AAA____HH#25
pantalon clous slim|AA8AAA______#25
pantalon evase|AA8AAA______#25
pantalon evase y=1.05|AA8AAA______#25
pantalon jodhpur rentre|AA8AAA____HH#25
pantalon rentre|AA8AAA____HH#25
pantalon rentre slim|AA8AAA____HH#25
pantalon slim|AA8AAA______#25
peignoir !fourrure len=0.65 m=0.44|_5mf___v_tHH|mZmZ___v_tHH#56,57,58
peignoir !fourrure len=0.92 m=0.47|_5mf___v_t__|mZmZ___v_t__#56,57,58
peignoir !fourrure len=0.95 m=0.48|_5mf___v_t__|mZmZ___v_t__#56,57,58
peignoir len=0.4 m=0.25|_5mf___v_tAA|mZmZ___v_tAA#56,57,58
peignoir len=0.45 m=0.3|_5mf___v_tAA|mZmZ___v_tAA#56,57,58
peignoir len=0.5 m=0.2|_5mf___v_tAA|mZmZ___v_tAA#56,57,58
peignoir len=0.55 m=0.2|_5mf___v_tAA|mZmZ___v_tAA#56,57,58
peignoir len=0.6 m=0.35|_5mf___v_tHH|mZmZ___v_tHH#56,57,58
peignoir len=0.6 m=0.42|_5mf___v_tHH|mZmZ___v_tHH#56,57,58
peignoir len=0.7|_5mf___v_tHH|mZmZ___v_tHH#56,57,58
peignoir len=0.75 m=0.42|_5mf___v_tHH|mZmZ___v_tHH#56,57,58
peignoir len=0.8 m=0.3|_5mf___v_t__|mZmZ___v_t__#56,57,58
peignoir len=0.85 m=0.46|_5mf___v_t__|mZmZ___v_t__#56,57,58
peignoir len=0.95 m=0.46|_5mf___v_t__|mZmZ___v_t__#56,57,58
plastron abdos arete|__D_D_AAAAAA#24
plastron abdos arete neon noyau|__D_D_AAAAAA#24
plastron abdos as=7 neon noyau|__D_D_AAAAAA#24
plastron abdos as=8 low=1.19 noyau|__D_D_AAAAAA#24
plastron abdos etoile galbe|__D_D_AAAAAA#24
plastron abdos low=1.17|__D_D_AAAAAA#24
plastron arete dos|__AAD_AAAAAA#24
plastron arete galbe low=1.15|__AAD_AAAAAA#24
plastron arete low=1.18|__AAD_AAAAAA#24
plastron arete low=1.18 noyau|__AAD_AAAAAA#24
plastron arete low=1.2 neon noyau|__AAD_AAAAAA#59
plastron coeur galbe low=1.17|__AAD_AAAAAA#24
plastron dos low=1.14 rivets|__AGD_AAAAAA#24
plastron dos low=1.16 noyau rivets|__AAD_AAAAAA#24
plastron galbe low=1.16|__AAD_AAAAAA#24
plastron galbe low=1.2|__AAD_AAAAAA#59
plastron galbe low=1.2 neon noyau|__AAD_AAAAAA#59
plastron galbe low=1.2 noyau|__AAD_AAAAAA#59
plastron low=1.14 rivets|__AGD_AAAAAA#24
plastron low=1.15|__AAD_AAAAAA#24
plastron low=1.17|__AAD_AAAAAA#24
plastron low=1.18 noyau|__AAD_AAAAAA#24
plastron low=1.2|__AAD_AAAAAA#59
plastron low=1.2 noyau|__AAD_AAAAAA#59
plastron low=1.22 rivets|D_AAAPAAAAAA#60
plastron neon noyau|__AAD_AAAAAA#24
portejarretelles|AAYAAAAAAAAA
sac|mZAAAAAAAAAA#61
short|AA8AAA__AAAA#25
short ample low=0.72 sport|AA8AAA__HHAA#25
short boutons low=0.85 y=1.05|AA8AAA__AAAA#25
short cotes low=0.74 sport|AA8AAA__HHAA#25
short cotes low=0.8 sport|AA8AAA__AAAA#25
short cotes low=0.82 sport|AA8AAA__AAAA#25
short franges|AA8AAA__AAAA#25
short franges low=0.83|AA8AAA__AAAA#25
short franges y=1.03|AA8AAA__AAAA#25
short low=0.68 sport|AA8AAA__HHAA#25
short low=0.68 sport y=0.98|AAAAAA__HHAA#25
short low=0.7|AA8AAA__HHAA#25
short low=0.7 sport|AA8AAA__HHAA#25
short low=0.8 sport|AA8AAA__AAAA#25
short low=0.82 sport|AA8AAA__AAAA#25
short low=0.84 sport|AA8AAA__AAAA#25
short sport|AA8AAA__AAAA#25
short y=1.03|AA8AAA__AAAA#25
short y=1.04|AA8AAA__AAAA#25
sous|____________#1
soutif !fleurs licou|_wAADwAAAAAA#24
soutif anneau bandeau|_wAADwAAAAAA#24
soutif anneau corbeille|_wAADwAAAAAA|-QAADwAAAAAA|8AAADwAAAAAA#62,63,40
soutif anneau licou|_wAADwAAAAAA#24
soutif anneau plongeant|-ZAADwAAAAAA#24,24,64
soutif anneau triangle|-QAADwAAAAAA|-QAADwAAAAAA|8AAADwAAAAAA#65,66,67
soutif balconnet|_wAADwAAAAAA|-QAADwAAAAAA#24
soutif balconnet bretelles|_wAADwAAAAAA|-QAADwAAAAAA#24
soutif balconnet bretelles noeud|_wAADwAAAAAA|-QAADwAAAAAA#24
soutif balconnet bretelles volants|_wAADwAAAAAA|-QAADwAAAAAA#24
soutif balconnet noeud|_wAADwAAAAAA|-QAADwAAAAAA#24
soutif balconnet volants|_wAADwAAAAAA|-QAADwAAAAAA#24
soutif bandeau|_wAADwAAAAAA#24
soutif bandeau bretelles|_wAADwAAAAAA#24
soutif bandeau bretelles noeud|_wAADwAAAAAA#24
soutif bandeau lacet|_wAADwAAAAAA#24
soutif bandeau neck|_wAADwAAAAAA#24
soutif bandeau noeud|_wAADwAAAAAA#24
soutif brassiere|_5AAD_AAAAAA#24
soutif corbeille|_wAADwAAAAAA|-QAADwAAAAAA|8AAADwAAAAAA#62,63,40
soutif corbeille noeud|_wAADwAAAAAA|-QAADwAAAAAA|8AAADwAAAAAA#62,63,40
soutif corbeille volants|_wAADwAAAAAA|-QAADwAAAAAA|8AAADwAAAAAA#62,63,40
soutif licou|_wAADwAAAAAA#24
soutif noeud plongeant|-ZAADwAAAAAA#24,24,64
soutif noeud triangle|-QAADwAAAAAA|-QAADwAAAAAA|8AAADwAAAAAA#65,66,67
soutif plongeant|-ZAADwAAAAAA#24,24,64
soutif torsade|_wAADwAAAAAA#24
soutif triangle|-QAADwAAAAAA|-QAADwAAAAAA|8AAADwAAAAAA#65,66,67
soutif triangle volants|-QAADwAAAAAA|-QAADwAAAAAA|8AAADwAAAAAA#65,66,67
tablier bavette|Zg9mYAC_AAAA#68
tablier bavette fl=0.13 len=0.18|Zg9mYACHAAAA#68
tablier bavette len=0.14 sansnoeud|Zg9mAAAHAAAA#68
tablier bavette len=0.17|Zg9mYACHAAAA#68
tablier bavette len=0.18|Zg9mYACHAAAA#68
tablier bavette len=0.2 sansnoeud|Zg9mAAAfAAAA#68
tablier bavette len=0.2 w=0.8|ZgZmYACXAAAA#68
tablier bavette len=0.24|Zg9mYAC_AAAA#68
tablier bavette len=0.27 sansnoeud|Zg9mAAA_AAAA#68
tablier bavette len=0.3 sansnoeud|Zg9mAAA_ACAA#68
tablier bavette len=0.62 w=0.95|Zg9mYAC_A_AA#68
tablier len=0.15 w=0.7|AAYAYACDAAAA
tablier len=0.19|AA8AYACXAAAA
tablier len=0.2|AA8AYACfAAAA
tablier len=0.22|AA8AYAC_AAAA
tablier len=0.28 w=0.8|AAYAYAC_AAAA
tablier len=0.4|AA8AYAC_AHAA
tablier len=0.45 w=0.85|AA8AYAC_AXAA
top|______AAAAAA#24
top ample court d=1.3 neck=large noue|_5APD_AAAAAA|_wAPD_AAAAAA|_wAAD_AAAAAA#24
top ample court d=1.31 neck=large tshirt|_5APD_AAAAAA|_5APD_AAAAAA|_5AAD_AAAAAA#24
top ample court d=1.33 manches neck=large|__APD_AAAAAA|_5APD_AAAAAA|_5AAD_AAAAAA#24
top ample court d=1.35 manches neck=bateau|__APDwAAAAAA|__APDwAAAAAA|__AADwAAAAAA#24
top ample court d=1.35 manches neck=large|__APD_AAAAAA|__APD_AAAAAA|__AAD_AAAAAA#24
top ample court neck=large tshirt|__APD_AAAAAA|__APD_AAAAAA|__AAD_AAAAAA#24
top ample court tshirt|__APD_AAAAAA|__APD_AAAAAA|__AAD_AAAAAA#24
top ample d=1.32 m=0.1 neck=v|______AAAAAA#24
top ample d=1.33 neck=large|______AAAAAA|_5____AAAAAA#24
top ample manches neck=montant|______AAAAAA#24
top arm=0.01 court d=1.33 low=1.09 neck=large|__APD_AAAAAA|_5APD_AAAAAA#24
top back=1.1 d=1.18 low=0.99 neck=plongeant|-Z__-QAAAAAA#45,46,47
top back=1.15 d=1.25 low=0.99 neck=v|_5__-QAAAAAA#24
top back=1.3 court d=1.34 low=1.1 neck=carre|__APD5AAAAAA|_5APD5AAAAAA#24
top boutons d=1.25 low=0.99 m=0.07 neck=v|_5____AAAAAA#24
top boutons d=1.32 m=0.13 neck=carre|_5____AAAAAA#24
top boutons m=0.11 neck=montant|______AAAAAA#24
top boutons m=0.14 neck=montant|______AAAAAA#24
top court d=1.26 lacet neck=v|_5APD_AAAAAA|_5APD_AAAAAA|_5AAD_AAAAAA#24
top court d=1.268 low=1.12 neck=coeur|_wAPDwAAAAAA|_wAPDwAAAAAA|-QAPDwAAAAAA#24
top court d=1.27 low=1.1 neck=coeur|_wAPDwAAAAAA|_wAPDwAAAAAA|-QAPDwAAAAAA#24
top court d=1.27 low=1.11 neck=coeur|_wAPDwAAAAAA|_wAPDwAAAAAA|-QAPDwAAAAAA#24
top court d=1.27 low=1.13 neck=coeur|_wAPDwAAAAAA|_wAPDwAAAAAA|-QAPDwAAAAAA#24
top court d=1.27 m=0.15 neck=v noue|_5APD_AAAAAA|_5APD_AAAAAA|_5AAD_AAAAAA#24
top court d=1.28 low=1.1 neck=licou|_2APD_AAAAAA#24
top court d=1.28 low=1.12 neck=droit|_wAPDwAAAAAA#24,39,69
top court d=1.28 neck=droit|_wAPDwAAAAAA|_wAPDwAAAAAA|_wAADwAAAAAA#24,39,69
top court d=1.29 neck=droit|_wAPDwAAAAAA|_wAPDwAAAAAA|_wAADwAAAAAA#24
top court d=1.3 lacet neck=v|__APD_AAAAAA|__APD_AAAAAA|__AAD_AAAAAA#24
top court d=1.31 low=1.11 neck=large|_5APD_AAAAAA#24
top court d=1.32 neck=v noue|__APD_AAAAAA|__APD_AAAAAA|__AAD_AAAAAA#24
top court d=1.33 low=1.08 m=0.44 neck=bateau|_5APDwAAAAAA|_wAPDwAAAAAA#24
top court d=1.33 low=1.13 neck=bateau|_5APDwAAAAAA|_wAPDwAAAAAA#24
top court d=1.33 neck=large|__APD_AAAAAA|_5APD_AAAAAA|_5AAD_AAAAAA#24
top court d=1.33 neck=large tshirt|__APD_AAAAAA|_5APD_AAAAAA|_5AAD_AAAAAA#24
top court d=1.34 neck=rond|__APD_AAAAAA|__APD_AAAAAA|_5AAD_AAAAAA#24
top court d=1.36 low=1.08 neck=rond tshirt|__APD_AAAAAA#24
top court d=1.36 neck=rond|__APD_AAAAAA|__APD_AAAAAA|__AAD_AAAAAA#24
top court low=1.14 neck=licou|_2AAD_AAAAAA#24
top court neck=carre|_5APD_AAAAAA|_5APD_AAAAAA|_5AAD_AAAAAA#24
top court neck=large|__APD_AAAAAA|__APD_AAAAAA|__AAD_AAAAAA#24
top court neck=licou neon|_2APD_AAAAAA|_2APD_AAAAAA|_2AAD_AAAAAA#24
top court neck=montant sans|__APD_AAAAAA|__APD_AAAAAA|__AAD_AAAAAA#24
top court neck=rond|__APD_AAAAAA|__APD_AAAAAA|__AAD_AAAAAA#24
top d=1.262 low=0.97 neck=coeur|_w___wAAAAAA|-Q___wAAAAAA#24,24,35
top d=1.268 neck=coeur|_w___wAAAAAA|_w___wAAAAAA|-Q___wAAAAAA#24
top d=1.27 low=0.99 neck=coeur|_w___wAAAAAA|_w___wAAAAAA|-Q___wAAAAAA#24
top d=1.27 low=1.0 neck=coeur|_wD__wAAAAAA|_wD__wAAAAAA|-QD__wAAAAAA#24
top d=1.29 low=0.99 neck=droit|_w___wAAAAAA#24
top d=1.3 lacet neck=v|______AAAAAA#24
top d=1.3 manches neck=v|______AAAAAA#24
top d=1.31 m=0.12 neck=carre|_5____AAAAAA#24
top d=1.34 low=0.99 m=0.32 neck=bateau|_____wAAAAAA|_5___wAAAAAA|_w___wAAAAAA#24
top d=1.34 m=0.06 neck=v|______AAAAAA#24
top d=1.34 manches neck=bateau|_____wAAAAAA|_5___wAAAAAA|_w___wAAAAAA#24
top d=1.36 neck=rond|______AAAAAA#24
top m=0.13 neck=carre poches|_5____AAAAAA#24
top m=0.2 neck=montant|______AAAAAA#24
top manches neck=montant|______AAAAAA#24
top manches neck=rond|______AAAAAA#24
top neck=montant sans|______AAAAAA#24
top neck=rond tshirt|______AAAAAA#24
top tshirt|______AAAAAA#24
traine fl=0.25 g=1.5 len=0.95|AAAAAA_A_A_A
traine fl=0.26 g=1.9 len=0.95|AAAAAA_A_A_A
traine fl=0.28 g=1.8 len=0.98|AAAAAA_A_A_A
traine fl=0.3 g=1.6 len=1.0|AAAAAA_A_A_A
traine g=1.3 len=0.88|AAAAAA_A_A_A
traine g=1.5 len=0.95|AAAAAA_A_A_A
traine g=1.6 len=0.8|AAAAAA_A_A_A
traine g=1.7 len=0.9|AAAAAA_A_A_A
traine g=1.7 len=0.95|AAAAAA_A_A_A
traine g=1.7 len=0.96|AAAAAA_A_A_A
traine g=1.8 len=0.85|AAAAAA_A_A_A
traine g=1.8 len=1.0|AAAAAA_A_A_A
traine g=1.9 len=0.5|AAAAAA_A_AAA
traine g=1.9 len=0.7|AAAAAA_A_AXA
traine g=2.0 len=0.75|AAAAAA_A_AXA
traine g=2.0 len=0.8|AAAAAA_A_A_A
traine g=2.0 len=0.9|AAAAAA_A_A_A
ventre|AA__8AAAAAAA
veste ample blouson zip|mZmZ__AAAAAA#54,54,55
veste ample clous roulees zip|mZmZ__AAAAAA#54,54,55
veste basques croisee epaulettes revers|mZmZ__AAAAAA#54,54,55
veste blouson col courte epaulettes zip|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste blouson courte|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste blouson courte poches zip|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste blouson courte roulees|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste blouson courte zip|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste blouson fermee haut zip|______AAAAAA#24
veste boutons col courte poches roulees|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste brandebourgs courte epaulettes haut raide|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste brandebourgs courte epaulettes sans|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste brandebourgs courte haut raide|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste brandebourgs fermee haut raide|______AAAAAA#24
veste clous courte epaulettes roulees|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste clous courte epaulettes sans|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste clous courte haut sans|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste clous courte poches roulees zip|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste clous courte sans|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste clous courte zip|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste col poches roulees zip|mZmZ__AAAAAA#54,54,55
veste courte|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste courte croisee epaulettes haut raide|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste courte epaulettes poches revers|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste courte epaulettes sans|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste courte fermee haut zip|__APD_AAAAAA|__APD_AAAAAA|__AAD_AAAAAA#24
veste courte haut poches sans zip|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste courte haut roulees zip|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste courte haut zip|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste courte ouvert revers roulees|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste courte poches roulees|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste courte poches sans|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste courte poches sans zip|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste courte queuedepie sans|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste courte revers sans|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste courte sans|mZAJD_AAAAAA|mZAJD_AAAAAA|mZAAD_AAAAAA#54,54,55
veste croisee epaulettes fermee haut|______AAAAAA#24
veste epaulettes queuedepie revers rm=satin rs=S|mZmZ__AAAAAA#54,54,55
veste epaulettes queuedepie revers sans|mZmZ__AAAAAA#54,54,55
veste fermee haut poches zip|______AAAAAA#24
veste haut poches sans zip|mZmZ__AAAAAA#54,54,55
veste queuedepie revers rs=B|mZmZ__AAAAAA#54,54,55
`;
export const HEART = `
_________________________________________________________________D
_______________________________z_________________________________D
______________________________7zH________________________________D
________________________feYY4h_z_____________n_f-________________D
________________________PcYY4A_h___________P_n_P8_n______________D
________________________PcYY4A_h_________f-P_D_P8_D_f-___________D
___________________________8_z___________________________________D
__________________________888z_z_________________________________D
________________________________P________________________________D
______________________________HeI________________________________D
____________________________PzwAD________________________________D
__________________________c48z_z_________________________________D
_______________________fOcYY4A_h_________f-P_D_P8_D_f-___________D
_______________________fOcYY4A_A_______n_f-H-B-H4_D_f-___________D
AAAAAAAAAAAAAAAAAAAAAAAAAAAAgAdAOAAAAAAAAAAAAAgDw9A8H4AAAAAAAAwAHC
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAcAOAAAAAAAAAAAAAgDw5AcH4AAAAAAAAwAHC
AAAAAAAAAAAAAAAAAAAAAAAAAAAAgAdAOAAAAAAAAAAAAAgDw5AcH4AAAAAAAAwAHC
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAGAAAAAAAAAAAAAgDw5AcH4AAAAAAAAwAHC
AAAAAAAAAAAAAAAAAAAAAAMcOcYY4A_A_DA_Aw_A8H4D8B-Dw_B-P8AD8B-B-D_h_D
AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAAAwAPAMAAAAAAAAAAAAAAAAAAADwAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAAAQY4AHAIAAAAAAAAAAAQA4AAPAwBgAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAAAAAAAEYYYYACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAA______________________________________________D
___________________AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA
AAAAAAAAAAAAAAAAAAA___________DAA___________________jx___________D
AAAAAAAAAAAAAAAAAAA_________PAAAA________________nalAA___________D
AAAAAAAAAAAAAAAAAAA________fLAAAA______________5nDAAAA__________DA
AAAAAAAAAAAAAAAAAAA________8_z___________________________________D
AAAAAAAAAAAAAAAAAAA________88z_z_________________________________D
AAAAAAAAAAAAAAAAAAA____________z_________________________________D
AAAAAAAAAAAAAAAAAAA_________PzwAD________________________________D
AAAAAAAAAAAAAAAAAAA_______c48z_z_________________________________D
AAAAAAAAAAAAAAAAAAA_____f-cY4h_z_______________f-________________D
AAAAAAAAAAAAAAAAAAA___________7zH________________________________D
AAAAAAAAAAAAAAAAAAA_________PAAAA___________________ee___________D
AAAAAAAAAAAAAAAAAAA___________7z3________________________________D
AAAAAAAAAAAAAAAAAAA_________PAAAA___________________-f___________D
AAAAAAAAAAAAAAAAAAA_____________P________________________________D
AAAAAAAAAAAAAAAAAAA_________feCAA___________________AA___________D
AAAAAAAAAAAAAAAAAAA___________PAM___________________n5___________D
AAAAAAAAAAAAAAAAAAA__________APAM_________________a9Dw___________D
AAAAAAAAAAAAAAAAAAA________f7APAM______________73fA4Dw__________DA
AAAAAAAAAAAAAAAAAAA_________vzxhD________________________________D
AAAAAAAAAAAAAAAAAAA_____feYY4h_z_____________n_f-________________D
AAAAAAAAAAAAAAAAAAA_____PcYY4A_h___________P_n_P8_n______________D
AAAAAAAAAAAAAAAAAAA_____PcYY4A_h_________f-P_D_P8_D_f-___________D
AAAAAAAAAAAAAAAAAAA_______888z___________________________________D
AAAAAAAAAAAAAAAAAAAAgBwgAAAQwAMAAwBAfAAPA4AOwBwDA8BAHAHewPwPwPwHcA
AAAAAAAAAAAAAAAAAAAeYYghxjEAAh4z3c4gzcgZGwD8D-B__w-N___OHDjDnb3tPD
AAAAAAAAAAAAAAAAAAAeYYAgRCAAAAYh2YYADMAYAgB4BmBb2wmN2b_GGDDDDByMHC
AAAAAAAAAAAAAAAAAAAeYYAAAAAAAAYAGYYADMAAAAAAAAADwwAMGY_GGDDDDByAHC
AAAAAAAAAAAAAAAAAAAeYYAAAAAAAAYAGYYgDcAAAAAAAAADwwAMGY_GGDDDDDzAHC
AAAAAAAAAAAAAAAAAAA____fOcY48z___________________________________D
AAAAAAAAAAAAAAAAAAA____fOcYY4A_z_____________n_f-_n______________D
AAAAAAAAAAAAAAAAAAA_____f-88_____________________________________D
AAAAAAAAAAAAAAAAAAA___feOcY48z_____________P_____________________D
AAAAAAAAAAAAAAAAAAA__8PcOcYY4A_h____H-_D_P8H-D_P8_D_f-___________D
AAAAAAAAAAAAAAAAAAAAhH-__________________________________________D
AAAAAAAAAAAAAAAAAAAAAAwj9________AAA4BA-B_____________A55________D
AAAAAAAAAAAAAAAAAAAADALEAAAAgANAMDAfAg_A8H4CkB2DwfA4DwAB4A8A8AcACA
AAAAAAAAAAAAAAAAAAA___________PeM________________________________D
AAAAAAAAAAAAAAAAAAA___________DAA___________________Bg___________D
AAAAAAAAAAAAAAAAAAA__________z___________________________________D
AAAAAAAAAAAAAAAAAAA_________v_5_3________________________________D
AAAAAAAAAAAAAAAAAAA________vH_4_3________________7_f_____________D
AAAAAAAAAAAAAAAAAAA________sHz4_3_____________v__5_f-f___________D
AAAAAAAAAAAAAAAAAAAe4fwjxjnnH_w_z4fA_PA_D4H8D-B-fg_H8Pe8D-B_D_j_9D
AAAAAAAAAAAAAAAAAAA___________HeI________________________________D
`;
// Matière d'une coupe dont la recette ne dit rien : le genre d'abord, puis ses exceptions.
export const CLOTH = `
ailes|metal
ailes bat r=0.45|cuir
ailes bat r=0.6|cuir
ailes bat r=0.95|cuir
ailes plume r=0.6|coton
ailes plume r=0.7|coton
ailes plume r=0.75|coton
ailes plume r=0.8|coton
ailes plume r=0.85|coton
ailes plume r=0.95|coton
ailes plume r=1.1|coton
antennes|metal
audio|composite
aureole|metal
ballons|coton
bandeau|coton
bandes|satin
bas|maille
baskets|maille
beret|velours
body|latex
bonnet|velours
bottes|cuir
boucles|metal
bracelets|metal
brassard|coton
bretelles|satin
calot|coton
cape|velours
capelet|velours
casque|composite
casque leve|cuir
casquette|coton
casquette note|metal
ceinture|metal
ceinture basse off=0.028 poches|cuir
ceinture basse poches|cuir
ceinture basse sans|cuir
ceinture etoile poches|cuir
ceinture h=0.05 sans y=1.0|cuir
ceinture off=0.017 poches|cuir
ceinture off=0.018 poches|cuir
ceinture off=0.024 poches y=1.0|cuir
ceinture poches|cuir
ceinture poches sans y=1.0|cuir
ceinture poches y=1.0|cuir
ceinture poches y=1.03|cuir
ceinture sans|cuir
ceinture sans y=1.03|cuir
chaines|metal
chapeau|cuir
chapeau capeline|maille
chapeau capeline plume|maille
chapeau paille|maille
chemise|coton
coiffe|dentelle
coiffe rubans|satin
col|velours
col !fourrure|fourrure
col collerette|dentelle
col g=0.4 h=0.07|coton
col h=0.05|coton
col h=0.055|coton
col h=0.06 off=0.016|coton
collants|maille
collier|metal
collier coeur riviere|vinyle
collier flocon riviere|vinyle
collier goutte n=2 perles|vinyle
collier goutte n=2 riviere|vinyle
collier goutte n=3 riviere|vinyle
collier goutte perles|vinyle
collier goutte riviere|vinyle
collier l=0.045 n=4 perles|vinyle
collier l=0.05 n=3 perles|vinyle
collier l=0.05 n=4 perles|vinyle
collier l=0.085 n=1 perles r=0.007|vinyle
collier losange riviere|vinyle
collier lune riviere|vinyle
collier n=1 riviere|vinyle
collier n=2 perles|vinyle
collier n=2 perles r=0.008|vinyle
collier n=3 perles|vinyle
collier perles|vinyle
combi|latex
cornes|composite
corset|satin
couronne|metal
cravate|satin
cuissards|metal
culotte|satin
echarpe|satin
embleme|metal
epaulettes|metal
epaulettes franges|satin
epaulieres|metal
escarpins|vinyle
fleur|velours
foulard|coton
fourragere|satin
fourreau|metal
gantelets|metal
gants|cuir
genouilleres|cuir
geta|coton
gilet|tactique
guirlande|velours
harnais|cuir
holster|cuir
jabot|dentelle
jambarts|metal
jambieres|maille
jarretiere|satin
jupe|coton
jupe asym js=7 jupon len=0.36|dentelle
jupe ballon js=S jupon len=0.5|dentelle
jupe evasee fl=0.14 js=n jupon len=0.27|dentelle
jupe evasee fl=0.15 jupon len=0.28|dentelle
jupe evasee fl=0.16 jupon len=0.22|dentelle
jupe evasee fl=0.17 jupon len=0.32|dentelle
jupe evasee jupon len=0.26|dentelle
jupe evasee jupon len=0.27|dentelle
jupe fl=0.17 jupon len=0.8 longue|dentelle
jupe fl=0.2 jupon len=0.88 longue|dentelle
jupe fl=0.24 jupon len=0.88 longue|dentelle
jupe fl=0.3 jupon len=0.92 longue|dentelle
jupe jupon len=0.22 n=24 plissee|dentelle
jupe jupon len=0.24 patineuse|dentelle
jupe n=10 ouverte plaques|composite
jupe n=10 plaques|composite
jupe n=7 ouverte plaques|composite
jupe n=8 ouverte plaques|composite
jupe n=8 plaques|composite
jupe n=9 ouverte plaques|composite
jupe n=9 plaques|composite
kimono|satin
lames|metal
leggings|latex
lunettes|metal
manches|coton
manteau|coton
masquette|cuir
masquette gaz|metal
medailles|satin
noeud|satin
oreilles|satin
pans|satin
pantalon|coton
pantalon bande slim|cuir
pantalon clous rentre slim|cuir
pantalon clous slim|cuir
pantalon rentre slim|cuir
pantalon slim|cuir
papillon|coton
peignoir|satin
plastron|metal
poignets|coton
portejarretelles|satin
ras|satin
reacteur|composite
roses|velours
ruban|satin
sac|tactique
sandales|cuir
sangles|cuir
short|denim
sous|tactique
soutif|satin
tablier|coton
top|coton
traine|satin
ventre|composite
veste|coton
visiere|composite
voile|dentelle
`;
