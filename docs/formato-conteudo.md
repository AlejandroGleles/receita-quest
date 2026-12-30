# Formato do conteúdo (src/content/<subjectId>.json)

```json
{
  "subjectId": "dtri",
  "sources": [{ "id": "ctn", "title": "Lei nº 5.172/1966 (CTN)", "url": "https://www.planalto.gov.br/ccivil_03/leis/l5172compilado.htm", "type": "norma" }],
  "lessons": [{
    "id": "dtri-l1",
    "topicCode": "3",
    "title": "O que é tributo",
    "objectives": ["..."],
    "sections": [{ "heading": "A ideia em linguagem simples", "body": "Parágrafos separados por linha em branco. Listas com linhas iniciadas por '- '." }],
    "example": { "title": "Exemplo resolvido", "body": "..." },
    "pitfalls": ["armadilha de prova"],
    "summary": ["ponto-chave"],
    "sourceIds": ["ctn"],
    "reviewedAt": "2026-12-29",
    "verification": "memoria" 
  }],
  "cards": [{ "id": "dtri-c1", "lessonId": "dtri-l1", "front": "...", "back": "..." }],
  "questions": [{
    "id": "dtri-q1", "lessonId": "dtri-l1", "origin": "original_ai", "difficulty": 1,
    "stem": "...", "options": ["a","b","c","d","e"], "answer": 0,
    "explanation": "por que a correta é correta", "optionNotes": ["nota A","nota B","nota C","nota D","nota E"],
    "trap": "armadilha do enunciado"
  }]
}
```

- `topicCode` precisa existir em `src/data/syllabus.raw.ts` para a disciplina.
- `verification`: "conferida" se o texto legal/fato foi verificado em fonte oficial nesta revisão; caso contrário "memoria" (o app avisa o aluno).
- Questões são sempre inéditas (`original_ai`). Nunca atribuir à FGV.
- Explicações não podem depender da ordem das alternativas (o app embaralha): não escrever "alternativa A".
- Cada aula: 450–800 palavras, do zero, com exemplo fiscal/aduaneiro.
- Ids com prefixo da disciplina e únicos.
