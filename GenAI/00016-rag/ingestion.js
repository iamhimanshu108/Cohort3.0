import { PDFParse}  from "pdf-parse"
import fs from "fs/promises";
import "dotenv/config";
import { CohereEmbeddings } from "@langchain/cohere";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { Pinecone } from '@pinecone-database/pinecone';


const parser = new PDFParse({
    data: await fs.readFile("./story.pdf"),
});

////// ----------  Extract text from PDF ---------- //////
const text = (await parser.getText()).text;



// ------  Split text into chunks of 1000 characters each ------ //////

const textSplitter =  new RecursiveCharacterTextSplitter({
    chunkSize: 500,
    chunkOverlap: 100,
});

const chunks = await textSplitter.splitText(text); // string[]



//----- INitialize Cohere Embeddings ------ //////

const embeddings = new CohereEmbeddings({
    apiKey: process.env.COHERE_API_KEY,
    model: "embed-v5.0-fast",
});

const vectors = await embeddings.embedDocuments(chunks)

console.log(vectors)




/// // ------  Initialize Pinecone Client ------ //////

const pc = new Pinecone({ apiKey: process.env.PINECONE_API_KEY });

const index = pc.Index({
    name: 'cohort-rag',
    host: "https://cohort-rag-40wfenz.svc.aped-4627-b74a.pinecone.io"
});

await index.documents.upsert({
    documents: vectors.map((vector, index) => {
        return {
            _id: `chunk-${index}`,
            embedding: vector,
            content: chunks[ index]
        }
    })
})