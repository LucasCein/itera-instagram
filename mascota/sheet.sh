# sheet.sh concept -> out/<c>_sheet.png (6 expresiones 3x2)
c=$1
node still.cjs $c out/${c}_neutral.png,out/${c}_happy.png,out/${c}_surprise.png,out/${c}_confused.png,out/${c}_focus.png,out/${c}_point.png '[{"expr":"neutral"},{"expr":"happy"},{"expr":"surprise"},{"expr":"confused"},{"expr":"focus"},{"expr":"point","cam":[1.2,0.3,11,0.9,-0.05,0,26]}]' 720 720 1 | grep -v GPU
ffmpeg -loglevel error -y $(for e in neutral happy surprise confused focus point; do echo -i out/${c}_$e.png; done) -filter_complex "[0][1][2][3][4][5]xstack=inputs=6:layout=0_0|w0_0|w0+w1_0|0_h0|w0_h0|w0+w1_h0,scale=1440:-1" out/${c}_sheet.png
