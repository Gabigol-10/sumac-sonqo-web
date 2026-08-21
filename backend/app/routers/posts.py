from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List

from app.database.database import get_db
from app.models.post import Post, Comment
from app.models.user import User
from app.schemas.post import PostCreate, PostResponse, CommentCreate, CommentResponse, PostPinUpdate
from app.dependencies.auth import get_current_user, get_current_active_admin

router = APIRouter(prefix="/posts", tags=["Community / Posts"])

@router.get("", response_model=List[PostResponse])
def get_posts(
    pinned: bool = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Retrieve all posts or only pinned posts, ordered by creation date descending
    query = db.query(Post)
    if pinned is not None:
        query = query.filter(Post.is_pinned == pinned)
    posts = query.order_by(Post.created_at.desc()).all()
    return posts

@router.post("", response_model=PostResponse, status_code=status.HTTP_201_CREATED)
def create_post(
    post_in: PostCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    new_post = Post(
        user_id=current_user.id,
        content=post_in.content
    )
    db.add(new_post)
    db.commit()
    db.refresh(new_post)
    return new_post

@router.delete("/{post_id}", status_code=status.HTTP_200_OK)
def delete_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Publicación no encontrada"
        )
    
    # Permission check: ADMIN or post author
    if current_user.role != "ADMIN" and post.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes los permisos necesarios para eliminar esta publicación"
        )
        
    db.delete(post)
    db.commit()
    return {"message": "Publicación eliminada exitosamente"}

@router.put("/{post_id}/pin", response_model=PostResponse)
def pin_post(
    post_id: int,
    pin_update: PostPinUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_admin)
):
    """
    Solo ADMIN puede destacar/des-destacar posts como avisos.
    """
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Publicación no encontrada"
        )
    
    post.is_pinned = pin_update.is_pinned
    db.commit()
    db.refresh(post)
    return post

@router.post("/{post_id}/comments", response_model=CommentResponse, status_code=status.HTTP_201_CREATED)
def create_comment(
    post_id: int,
    comment_in: CommentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    post = db.query(Post).filter(Post.id == post_id).first()
    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Publicación no encontrada"
        )
        
    new_comment = Comment(
        post_id=post_id,
        user_id=current_user.id,
        content=comment_in.content
    )
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)
    return new_comment

@router.delete("/comments/{comment_id}", status_code=status.HTTP_200_OK)
def delete_comment(
    comment_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    comment = db.query(Comment).filter(Comment.id == comment_id).first()
    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comentario no encontrado"
        )
        
    # Permission check: ADMIN, comment author, or post author
    is_admin = current_user.role == "ADMIN"
    is_comment_author = comment.user_id == current_user.id
    is_post_author = comment.post.user_id == current_user.id
    
    if not (is_admin or is_comment_author or is_post_author):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes los permisos necesarios para eliminar este comentario"
        )
        
    db.delete(comment)
    db.commit()
    return {"message": "Comentario eliminado exitosamente"}
