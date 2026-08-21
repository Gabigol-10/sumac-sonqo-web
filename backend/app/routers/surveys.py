from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from typing import List

from app.database.database import get_db
from app.models.survey import Survey, SurveyResponse
from app.models.user import User
from app.schemas.survey import (
    SurveyCreate, SurveyResponse as SurveySchemaResponse,
    SurveyVote, SurveyVoteResponse, SurveyResults, SurveyStatusUpdate, SurveyBase
)
from app.dependencies.auth import get_current_user, get_current_active_admin

router = APIRouter(prefix="/surveys", tags=["Surveys"])

@router.get("", response_model=List[SurveySchemaResponse])
def get_surveys(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "ADMIN":
        return db.query(Survey).all()
    else:
        return db.query(Survey).filter(Survey.is_active == True).all()

@router.post("", response_model=SurveySchemaResponse, status_code=status.HTTP_201_CREATED)
def create_survey(
    survey_in: SurveyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    if not survey_in.options or len(survey_in.options) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La encuesta debe tener al menos 2 opciones"
        )
        
    new_survey = Survey(
        question=survey_in.question,
        options=survey_in.options,
        is_active=True
    )
    db.add(new_survey)
    db.commit()
    db.refresh(new_survey)
    return new_survey

@router.post("/{survey_id}/vote", response_model=SurveyVoteResponse, status_code=status.HTTP_201_CREATED)
def vote_in_survey(
    survey_id: int,
    vote_in: SurveyVote,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    survey = db.query(Survey).filter(Survey.id == survey_id).first()
    if not survey:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Encuesta no encontrada"
        )

    if not survey.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La encuesta está inactiva"
        )

    if vote_in.selected_option not in survey.options:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La opción seleccionada no es válida para esta encuesta"
        )

    # Proactive check for double voting
    existing_vote = db.query(SurveyResponse).filter(
        SurveyResponse.survey_id == survey_id,
        SurveyResponse.user_id == current_user.id
    ).first()
    if existing_vote:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya has votado en esta encuesta"
        )

    new_vote = SurveyResponse(
        survey_id=survey_id,
        user_id=current_user.id,
        selected_option=vote_in.selected_option
    )
    db.add(new_vote)

    try:
        db.commit()
        db.refresh(new_vote)
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Ya has votado en esta encuesta"
        )

    return new_vote

@router.get("/{survey_id}/results", response_model=SurveyResults)
def get_survey_results(
    survey_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    survey = db.query(Survey).filter(Survey.id == survey_id).first()
    if not survey:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Encuesta no encontrada"
        )

    # Permission check: ADMIN can see results anytime.
    # PARTICIPANT can only see results if they have already voted in this survey.
    if current_user.role != "ADMIN":
        voted = db.query(SurveyResponse).filter(
            SurveyResponse.survey_id == survey_id,
            SurveyResponse.user_id == current_user.id
        ).first()
        if not voted:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Vota primero para ver los resultados"
            )

    # Calculate results
    responses = db.query(SurveyResponse).filter(SurveyResponse.survey_id == survey_id).all()
    results_map = {opt: 0 for opt in survey.options}
    
    for r in responses:
        if r.selected_option in results_map:
            results_map[r.selected_option] += 1

    return SurveyResults(
        survey_id=survey.id,
        question=survey.question,
        options=survey.options,
        is_active=survey.is_active,
        results=results_map
    )

@router.put("/{survey_id}", response_model=SurveySchemaResponse)
def update_survey(
    survey_id: int,
    survey_in: SurveyBase,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """
    Actualizar una encuesta (solo si NO tiene votos)
    """
    survey = db.query(Survey).filter(Survey.id == survey_id).first()
    if not survey:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Encuesta no encontrada"
        )
    
    # Verificar si tiene votos
    votes_count = db.query(SurveyResponse).filter(
        SurveyResponse.survey_id == survey_id
    ).count()
    
    if votes_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede editar una encuesta que ya tiene votos"
        )
    
    # Validar opciones
    if not survey_in.options or len(survey_in.options) < 2:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La encuesta debe tener al menos 2 opciones"
        )
    
    # Actualizar
    survey.question = survey_in.question
    survey.options = survey_in.options
    db.commit()
    db.refresh(survey)
    return survey

@router.delete("/{survey_id}", status_code=status.HTTP_200_OK)
def delete_survey(
    survey_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """
    Eliminar una encuesta (solo si NO tiene votos)
    """
    survey = db.query(Survey).filter(Survey.id == survey_id).first()
    if not survey:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Encuesta no encontrada"
        )
    
    # Verificar si tiene votos
    votes_count = db.query(SurveyResponse).filter(
        SurveyResponse.survey_id == survey_id
    ).count()
    
    if votes_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No se puede eliminar una encuesta que ya tiene votos"
        )
    
    db.delete(survey)
    db.commit()
    return {"message": "Encuesta eliminada exitosamente"}

@router.put("/admin/{survey_id}/status", response_model=SurveySchemaResponse)
def update_survey_status(
    survey_id: int,
    status_in: SurveyStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    survey = db.query(Survey).filter(Survey.id == survey_id).first()
    if not survey:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Encuesta no encontrada"
        )
    
    survey.is_active = status_in.is_active
    db.commit()
    db.refresh(survey)
    return survey
