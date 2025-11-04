import logging
import platform
from typing import Optional

from fastapi import HTTPException, Request, status

# Conditional import for Windows-only modules
if platform.system() == "Windows":
    try:
        import winkerberos as kerberos
    except ImportError:
        kerberos = None
else:
    kerberos = None

logger = logging.getLogger(__name__)


class WindowsAuthError(Exception):
    """Custom exception for Windows authentication errors"""
    pass


def initialize_kerberos(service: str = "HTTP"):
    """Initialize Kerberos for Windows authentication"""
    if platform.system() != "Windows":
        raise WindowsAuthError("Kerberos authentication is only available on Windows")
    
    if kerberos is None:
        raise WindowsAuthError("winkerberos library is not installed")
    
    try:
        # Initialize Kerberos context
        kerberos.authGSSServerInit(service)
        return True
    except Exception as e:
        logger.error(f"Failed to initialize Kerberos: {e}")
        raise WindowsAuthError(f"Kerberos initialization failed: {e}")


def authenticate_windows_user(request: Request) -> Optional[str]:
    """
    Authenticate user using Windows Authentication (Kerberos/NTLM)
    Returns the authenticated username or None if authentication fails
    """
    if platform.system() != "Windows":
        return None
    
    if kerberos is None:
        return None
    
    try:
        # Get the Authorization header
        auth_header = request.headers.get("Authorization")
        if not auth_header:
            # No authentication header provided
            return None
        
        # Check if it's a Negotiate (Kerberos/NTLM) header
        if not auth_header.startswith("Negotiate "):
            return None
        
        # Extract the token
        token = auth_header[10:]  # Remove "Negotiate " prefix
        
        # Initialize server context
        # Note: In a production environment, you would need to properly manage the context
        # This is a simplified example
        service = "HTTP@localhost"  # This should be configured properly
        result, context = kerberos.authGSSServerInit(service)
        
        if result != kerberos.AUTH_GSS_COMPLETE:
            raise WindowsAuthError("Failed to initialize server context")
        
        # Process the token
        result = kerberos.authGSSServerStep(context, token)
        
        if result == kerberos.AUTH_GSS_COMPLETE:
            # Get the authenticated user
            user = kerberos.authGSSServerUserName(context)
            # Clean up
            kerberos.authGSSServerClean(context)
            return user
        
        # Clean up
        kerberos.authGSSServerClean(context)
        return None
        
    except Exception as e:
        logger.error(f"Windows authentication failed: {e}")
        return None


def get_windows_username(request: Request) -> str:
    """
    Get Windows username from request.
    This is a simplified version that extracts username from headers.
    In production, you should use proper Kerberos/NTLM authentication.
    """
    # For development/testing, we can use a custom header
    dev_user = request.headers.get("X-Windows-User")
    if dev_user:
        return dev_user
    
    # Try to get from REMOTE_USER header (set by IIS or reverse proxy)
    remote_user = request.headers.get("REMOTE_USER")
    if remote_user:
        return remote_user
    
    # Try to authenticate with Kerberos/NTLM
    authenticated_user = authenticate_windows_user(request)
    if authenticated_user:
        return authenticated_user
    
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Windows authentication required",
        headers={"WWW-Authenticate": "Negotiate"},
    )