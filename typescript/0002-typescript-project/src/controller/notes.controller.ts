import type { Request, Response, NextFunction } from 'express';
import type { Note } from '../types/note.type.js';





export async function createNoteController(req:Request<{}, {}, Note>, res: Response, next: NextFunction) {

    const  { } = req.body; 
    
    
}

