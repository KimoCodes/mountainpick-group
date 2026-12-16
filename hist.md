 1005  git add .
 1006  git commit -m "tensor first push"
 1007  git push
 1008  clear
 1009  npm audit
 1010  clear
 1011  npm audit --omit=dev
 1012  node -p 'const p=require("./package.json"); ({dependencies:p.dependencies, devDependencies:p.devDependencies})'\nnpm ls vitest prisma
 1013  clear
 1014  clear
 1015  clear
 1016  git status --short          # should be empty before you start\ngit switch -c update-vitest\nnpm install -D vitest@5.1.2\nnpm test && npm run build
 1017  clear
 1018  clear
 1019  clear
 1020  git add package.json package-lock.json\ngit commit -m "Upgrade Vitest to 5.1.2"\ngit switch main\ngit merge update-vitest\ngit log --oneline origin/main..main\ngit push
